# <img src="public/img/logo.svg" alt="CSGame" width="280">

Revision games and Python lessons for **OCR GCSE (9–1) Computer Science (J277)**, built for 14–16 year olds,
with student accounts that save progress and teacher accounts for creating Python lessons and tracking classes.
An Express app with EJS views, styled with the **Shift One** design system (dark by default, with a light theme).

## What's inside

**12 games**, each mapped to the [J277 specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf):

| Game | Spec | |
| --- | --- | --- |
| 👾 Binary Invaders | 1.2 | Arcade shooter: set 8 bits to match an invader's denary or hex value |
| 🛡️ Firewall Defender | 1.4 | Deploy the right defence (firewall, encryption, validation…) before threats hit the server |
| 🔤 Byteword | All | Wordle-style daily word from the spec vocabulary |
| ⚡ Quiz Blitz | All | 166 timed questions, streak multipliers, sudden-death mode |
| 🕵️ SQL Detective | 2.2 | Solve a mystery with real `SELECT … FROM … WHERE` queries |
| 🧠 CPU Simulator | 1.1 | Be the control unit: run a program step by step through PC, MAR, MDR and ACC |
| 🎨 Pixel Decoder | 1.2 | Decode and encode 1-bit and 2-bit images, then calculate file sizes |
| 🔌 Logic Lab | 2.4 | AND/OR/NOT circuits with up to three inputs and their truth tables |
| 📊 Algorithm Arena | 2.1 | Step through bubble, insertion and merge sort, binary and linear search |
| 🔢 Binary Blaster | 1.2 | 90-second rounds on binary, hex, addition, shifts, units and file sizes |
| 🧾 Code Tracer | 2.2–2.3 | Predict the output of Exam Reference Language and find bugs |
| 🧩 Keyword Match | All | Match key terms to definitions against the clock |

**Engagement:** XP, levels and ranks, 26 badges, combos, a daily challenge, day streaks, sound effects,
confetti, avatars and class leaderboards. Anyone can play without signing up; progress is kept in the
browser until they create an account, then it's saved to the account and follows them to any device.

**Python:** real Python 3 runs in the browser ([Pyodide](https://pyodide.org)). There are 10 auto-marked starter
lessons (variables, casting, selection, loops, strings, lists, functions, validation, files, searching and
sorting) plus a playground.

**Student accounts:** anyone can create a free account at `/signup` with a name, a username and a password
(no email needed). Their XP, badges, high scores, streaks and lesson progress are saved to the account, so they
can log in on any computer and carry on. Progress made before signing up is kept. Logging out clears the
browser, so a shared school computer is safe for the next person. Students join one or more classes with a
class code (at sign-up, or later from **Learn** or **Profile**) and can leave a class without losing anything.

**Teachers** create classes with join codes, build lessons from text, runnable examples, auto-marked
exercises and quick questions (or copy a starter lesson), publish them to classes, see every student's progress
and code, reset a student's password and remove students from a class. Creating a teacher account needs the
**teacher code** (see below), so students can't make one.

### The teacher code

The first time the server starts it makes up a code like `K7QX-M2PD`, saves it in the database and prints it:

```
Teacher sign-up code: K7QX-M2PD  (teachers need this to create an account; ...)
```

With PM2, find it with `pm2 logs CsGame`. Any teacher can also see it (and copy it for a colleague) on their
dashboard. To choose your own code, set `TEACHER_SIGNUP_CODE` instead. The code isn't case-sensitive.

## Running it

Needs [Node.js](https://nodejs.org) 18 or newer and a **MySQL** (5.7+) or **MariaDB** (10.3+) database. CSGame is
an [Express](https://expressjs.com) app with [EJS](https://ejs.co) views; accounts, classes, lessons and progress
are stored in MySQL.

### 1. Make a database and user

In the MySQL shell (`sudo mysql`, or `mysql -u root -p`), pick a password and run:

```sql
CREATE DATABASE csgame CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'csgame'@'localhost' IDENTIFIED BY 'choose-a-password';
GRANT ALL PRIVILEGES ON csgame.* TO 'csgame'@'localhost';
```

CSGame creates its tables itself the first time it connects.

### 2. Fill in `.env`

```sh
npm install     # Express, EJS, the MySQL driver – and Pyodide, so Python is served locally
npm start       # the first time, this creates .env from .env.example and stops
```

Open `.env` and put in your database details:

```sh
DB_HOST=localhost
DB_PORT=3306
DB_USER=csgame
DB_PASSWORD=choose-a-password
DB_NAME=csgame
```

`.env` is in `.gitignore`, so the password never ends up in git. If something's wrong, CSGame says what (wrong
password, MySQL not running, no access to the database…) and how to fix it.

### 3. Start it

```sh
npm start       # http://localhost:1001
```

With PM2: `pm2 restart CsGame` (or `pm2 start server.js --name CsGame`), then `pm2 logs CsGame` to see that it
connected and to find the teacher code. CSGame always reads the `.env` in its own folder, wherever it is started from.

Pyodide is an optional dependency. If it isn't installed, browsers download Python from the jsDelivr CDN instead.
Serving it locally is faster and works on school networks that block CDNs.

### Settings (`.env` or environment variables)

| Variable | Default | |
| --- | --- | --- |
| `DB_HOST`, `DB_PORT` | `localhost`, `3306` | Where MySQL is |
| `DB_USER`, `DB_PASSWORD` | | The MySQL user CSGame logs in as |
| `DB_NAME` | `csgame` | The database to use. It's created if it doesn't exist and the user is allowed to. |
| `DATABASE_URL` | | Instead of the `DB_` settings: `mysql://user:password@host:3306/csgame` |
| `DB_SSL` | `false` | `true` to connect over TLS (most cloud databases need this) |
| `DB_SOCKET` | *(found automatically)* | MySQL's socket file. With `DB_HOST=localhost` CSGame uses the socket, like the `mysql` command does; set this only if it's somewhere unusual. `DB_HOST=127.0.0.1` connects over TCP instead. |
| `PORT` | `1001` | Port to listen on |
| `TEACHER_SIGNUP_CODE` | *(generated)* | The code teachers need to create an account. If unset, one is generated and saved in the database. |

Real environment variables win over `.env`, so hosts that set `DATABASE_URL` for you (Railway, Render…) just work.

### If it can't connect

CSGame's log (`pm2 logs CsGame`) says what went wrong and how to fix it. The usual causes:

- **Wrong port.** `DB_PORT` is MySQL's own port, normally `3306`, not the address of phpMyAdmin or a hosting panel
  (often `8080`). If you point it at a website, CSGame tells you so.
- **MySQL is on the same server** – use `DB_HOST=localhost`, not the server's public IP. Connecting to the public
  IP makes MySQL treat CSGame as an outside computer, so a `'user'@'localhost'` account won't match.
- **Login turned down** – the log quotes MySQL, e.g. `Access denied for user 'csgame'@'localhost' (using password: YES)`.
  Check the login with `mysql -u csgame -p`; the log lists the commands to create the user or reset its password.
  A password containing `#` must be in quotes in `.env` (`DB_PASSWORD="my#password"`), because `#` starts a comment.
- **Right after a reboot** MySQL may still be starting, so CSGame keeps trying for two minutes before giving up.

### Upgrading from `db.json`

Before MySQL, CSGame kept everything in `data/db.json`. If that file is there the first time CSGame connects to
an empty database, it's imported: teachers, students, classes, lessons, progress, the teacher code and even
logged-in sessions. The file is left in place as a backup and is never imported twice.

### Tests

```sh
TEST_DATABASE_URL=mysql://root:password@localhost npm test
```

Each test file creates its own throwaway database on that server (so the user needs permission to create
databases) and drops it afterwards. Your real database is never touched. Without `TEST_DATABASE_URL`, only the
tests that don't need a database run – including every starter lesson's model solution, run in real Python.

### Deploying

Run CSGame on any host that runs Node (a school server, Render, Railway, Fly.io, a VPS…), behind HTTPS, with
the database settings in `.env` or the environment. Back up the database (for example
`mysqldump csgame > csgame.sql`). Cookies are marked `Secure` automatically when the request arrives over HTTPS
(including via an `X-Forwarded-Proto: https` proxy). Several copies of the server can share one database.

Stylesheets and scripts are linked with a stamp taken from their bytes (`app.locals.styleVersion` and
`assetVersion`), so browsers can cache them for a year and still pick up changes. The stamp is worked out when
the server starts, so restart it after editing anything in `public/`.

### Security notes

- Passwords are hashed with scrypt; sessions are random tokens in `HttpOnly`, `SameSite=Lax` cookies.
- Teacher accounts always need the teacher code. It's compared in constant time and never shown to students.
- Logins, registration and class joins are rate-limited; cross-site writes are rejected.
- A student's saved progress is merged, never overwritten, so two devices can't wipe each other's XP. The
  server only embeds a student's own progress in the pages they're served.
- EJS escapes everything a teacher or student types; page data for scripts is embedded as escaped JSON.
- Exercise tests run in the student's browser, so a determined student could fake a pass – fine for practice,
  not for formal assessment. Teachers can always open the code a student submitted.
- There is no password-reset email yet. A teacher can reset a student's password from the class page; a
  teacher who forgets their own needs someone with access to the server to help.
- Students from before accounts existed (who joined with a name and PIN) are upgraded when `db.json` is imported:
  each gets a username made from their name (e.g. "Jo Bloggs" → `jobloggs`) and their PIN becomes their password.
- All database queries use placeholders, never text pasted into SQL.

## How Python runs

`public/js/py-worker.js` runs Pyodide in a Web Worker. The server sends cross-origin isolation headers
(COOP/COEP), which allow shared memory. With shared memory, `input()` pauses for typing in the console and
**Stop** interrupts a runaway loop. In browsers that don't support `credentialless` (Safari), input is read from an
input box and Stop restarts the worker.

When checking an exercise, each test's `input` lines are fed to `input()` and the printed output is compared
with `expected`, ignoring trailing spaces and blank lines. Prompts inside `input()` don't count.

## Logo

The mark is a play button that is also a code prompt (`▶_`): games and programming. The files are in
`public/img`. `logo.svg` is the mark with the wordmark, and its text switches between dark and light with the
viewer's theme. `logo-mark.svg` is the mark alone, which is also the favicon. `social.png` is the preview image
shown when someone shares a link to the site. `apple-touch-icon.png` is the home-screen icon, and
`public/favicon.ico` is for older browsers. In pages, `views/partials/logo-mark.ejs` draws the mark inline.

## Project layout

```
server.js                 starts the HTTP server
app.js                    the Express app: EJS, headers, asset stamps, static files, Pyodide, errors
routes/pages.js           page routes (rendered with EJS); old *.html addresses redirect here
routes/api.js             JSON API under /api
lib/db.js                 MySQL connection pool, tables and connection advice
lib/legacy-import.js      the one-off import of data/db.json
lib/                      sessions, data model (model.js, rows.js), security helpers, spec map, teacher code
.env.example              the settings file `npm start` copies to .env
views/
  partials/               top (head + Shift One sidebar), bottom (footer + scripts), page-head
  index.ejs, account/ (log in, sign up), learn/, games/, teacher/, playground, leaderboard, profile, spec, error
public/
  css/shift-one.css       Shift One design system (unchanged)
  css/games.css           what the games add, using only Shift One tokens
  css/pages/*.css         what single pages add
  img/                    logo, favicon and link-preview image
  js/catalog.js           games, badges, ranks, icons and navigation – shared by the server and browser
  js/common.js            hydrates the sidebar; profile, account sync, XP/levels/badges, daily challenge, sounds, toasts
  js/progress-merge.js    merges two copies of a player's progress – shared by the server and browser
  js/pages/*.js           the script for each page that needs one
  js/python.js, py-worker.js   Python runner (Pyodide in a worker)
  js/editor.js            code editor, console and Markdown renderer
  js/lesson-view.js       renders and marks a lesson
  js/lesson-templates.js  the 10 starter lessons
  js/minisql.js           tiny SQL engine for SQL Detective
  js/questions.js         quiz bank · js/glossary.js key terms
tests/                    node:test suites
```

Pages are rendered on the server, including everything that depends on who is signed in: the teacher
dashboard, class pages, the student's class lessons, the leaderboard and lesson content. Each player's XP,
badges and high scores live in their browser (filled in by `common.js`). For a signed-in student the server
embeds their saved progress in each page; `common.js` merges it with the browser's copy
(`public/js/progress-merge.js`, shared with the server) and sends changes back to `/api/account/progress`.

### URLs

`/` home · `/quiz`, `/invaders`, … one per game · `/learn` and `/learn/:slug` starter lessons ·
`/lessons/:id` a class lesson · `/playground` · `/leaderboard` · `/profile` · `/spec` · `/signup` · `/login` ·
`/teacher` · `/teacher/classes/:id` · `/teacher/lessons/:id` (editor) · `/teacher/lessons/:id/preview`

To add quiz questions, append to `QUESTIONS` in `public/js/questions.js` with the spec section in `t` and the
correct answer first in `o`. To add a starter lesson, add it to `LESSON_TEMPLATES` – `npm test` will check its
solutions pass.

Not affiliated with or endorsed by OCR.
