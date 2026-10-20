# CSGame

Revision games and Python lessons for **OCR GCSE (9–1) Computer Science (J277)**, built for 14–16 year olds,
with teacher accounts for creating Python lessons and tracking classes. An Express app with EJS views, styled
with the **Shift One** design system (dark by default, with a light theme).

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
confetti, avatars and class leaderboards. Player progress is saved in the browser and, for students in a
class, synced to the class leaderboard.

**Python:** real Python 3 runs in the browser ([Pyodide](https://pyodide.org)). There are 10 auto-marked starter
lessons (variables, casting, selection, loops, strings, lists, functions, validation, files, searching and
sorting) plus a playground.

**Teachers** can register, create classes with join codes, build lessons from text, runnable examples,
auto-marked exercises and quick questions (or copy a starter lesson), publish them to classes, see every
student's progress and code, and reset student PINs. Students join with the class code, their name and a
4-digit PIN – no email needed.

## Running it

Needs [Node.js](https://nodejs.org) 18 or newer. CSGame is an [Express](https://expressjs.com) app with
[EJS](https://ejs.co) views.

```sh
npm install     # Express, EJS – and Pyodide, so Python is served locally
npm start       # http://localhost:1001
npm test        # API and page tests, plus every starter lesson's model solution run in real Python
```

Pyodide is an optional dependency. If it isn't installed, browsers download Python from the jsDelivr CDN instead.
Serving it locally is faster and works on school networks that block CDNs.

### Configuration (environment variables)

| Variable | Default | |
| --- | --- | --- |
| `PORT` | `1001` | Port to listen on |
| `DATA_DIR` | `./data` | Where `db.json` (accounts, classes, lessons, progress) is stored |
| `TEACHER_SIGNUP_CODE` | *(unset)* | If set, teachers need this code to create an account. **Set this on any public server.** |

### Deploying

Run `npm install && npm start` on any host that runs Node (a school server, Render, Railway, Fly.io, a VPS…),
behind HTTPS. Keep `DATA_DIR` on persistent storage and back up `db.json`. Cookies are marked `Secure`
automatically when the request arrives over HTTPS (including via an `X-Forwarded-Proto: https` proxy).

Stylesheets and scripts are linked with a stamp taken from their bytes (`app.locals.styleVersion` and
`assetVersion`), so browsers can cache them for a year and still pick up changes. The stamp is worked out when
the server starts, so restart it after editing anything in `public/`.

### Security notes

- Passwords and PINs are hashed with scrypt; sessions are random tokens in `HttpOnly`, `SameSite=Lax` cookies.
- Logins, registration and class joins are rate-limited; cross-site writes are rejected.
- EJS escapes everything a teacher or student types; page data for scripts is embedded as escaped JSON.
- Exercise tests run in the student's browser, so a determined student could fake a pass – fine for practice,
  not for formal assessment. Teachers can always open the code a student submitted.
- There is no password-reset email yet, so a teacher who forgets their password needs someone with access to
  the server to help.

## How Python runs

`public/js/py-worker.js` runs Pyodide in a Web Worker. The server sends cross-origin isolation headers
(COOP/COEP), which allow shared memory. With shared memory, `input()` pauses for typing in the console and
**Stop** interrupts a runaway loop. In browsers that don't support `credentialless` (Safari), input is read from an
input box and Stop restarts the worker.

When checking an exercise, each test's `input` lines are fed to `input()` and the printed output is compared
with `expected`, ignoring trailing spaces and blank lines. Prompts inside `input()` don't count.

## Project layout

```
server.js                 starts the HTTP server
app.js                    the Express app: EJS, headers, asset stamps, static files, Pyodide, errors
routes/pages.js           page routes (rendered with EJS); old *.html addresses redirect here
routes/api.js             JSON API under /api
lib/                      storage (store.js), sessions, security helpers, data model, spec map
views/
  partials/               top (head + Shift One sidebar), bottom (footer + scripts), page-head
  index.ejs, learn/, games/, teacher/, playground, leaderboard, profile, spec, error
public/
  css/shift-one.css       Shift One design system (unchanged)
  css/games.css           what the games add, using only Shift One tokens
  css/pages/*.css         what single pages add
  js/catalog.js           games, badges, ranks, icons and navigation – shared by the server and browser
  js/common.js            hydrates the sidebar; profile, XP/levels/badges, daily challenge, sounds, toasts, modals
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
badges and high scores are kept in their browser and filled in by `common.js`.

### URLs

`/` home · `/quiz`, `/invaders`, … one per game · `/learn` and `/learn/:slug` starter lessons ·
`/lessons/:id` a class lesson · `/playground` · `/leaderboard` · `/profile` · `/spec` ·
`/teacher` · `/teacher/classes/:id` · `/teacher/lessons/:id` (editor) · `/teacher/lessons/:id/preview`

To add quiz questions, append to `QUESTIONS` in `public/js/questions.js` with the spec section in `t` and the
correct answer first in `o`. To add a starter lesson, add it to `LESSON_TEMPLATES` – `npm test` will check its
solutions pass.

Not affiliated with or endorsed by OCR.
