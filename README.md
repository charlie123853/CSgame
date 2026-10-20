# CSGame

Revision games and Python lessons for **OCR GCSE (9–1) Computer Science (J277)**, built for 14–16 year olds,
with teacher accounts for creating Python lessons and tracking classes. Styled with the **Shift One** design
system (dark by default, with a light theme).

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

Needs [Node.js](https://nodejs.org) 18 or newer. The server has no runtime dependencies.

```sh
npm install     # optional, but recommended: installs Pyodide so Python is served locally
npm start       # http://localhost:3000
npm test        # API tests, and checks every starter lesson's model solution with real Python
```

Without `npm install`, browsers download Python from the jsDelivr CDN instead. Serving it locally is faster
and works on school networks that block CDNs.

### Configuration (environment variables)

| Variable | Default | |
| --- | --- | --- |
| `PORT` | `3000` | Port to listen on |
| `DATA_DIR` | `./data` | Where `db.json` (accounts, classes, lessons, progress) is stored |
| `TEACHER_SIGNUP_CODE` | *(unset)* | If set, teachers need this code to create an account. **Set this on any public server.** |

### Deploying

Run `npm install && npm start` on any host that runs Node (a school server, Render, Railway, Fly.io, a VPS…),
behind HTTPS. Keep `DATA_DIR` on persistent storage and back up `db.json`. Cookies are marked `Secure`
automatically when the request arrives over HTTPS (including via an `X-Forwarded-Proto: https` proxy).

The games and starter lessons also work as a plain static site (e.g. GitHub Pages serving `public/`).
Teacher accounts, classes and leaderboards need the Node server.

### Security notes

- Passwords and PINs are hashed with scrypt; sessions are random tokens in `HttpOnly`, `SameSite=Lax` cookies.
- Logins, registration and class joins are rate-limited; cross-site writes are rejected.
- Exercise tests run in the student's browser, so a determined student could fake a pass – fine for practice,
  not for formal assessment. Teachers can always open the code a student submitted.
- There is no password-reset email yet, so a teacher who forgets their password needs someone with access to
  the server to help.

## How Python runs

`public/js/py-worker.js` runs Pyodide in a Web Worker. The server sends cross-origin isolation headers
(COOP/COEP), which allow shared memory. With shared memory, `input()` pauses for typing in the console and
**Stop** interrupts a runaway loop. On hosts without those headers (and in browsers that don't support
`credentialless`), input is read from an input box and Stop restarts the worker.

When checking an exercise, each test's `input` lines are fed to `input()` and the printed output is compared
with `expected`, ignoring trailing spaces and blank lines. Prompts inside `input()` don't count.

## Project layout

```
server.js                 HTTP server and JSON API (no dependencies)
tests/                    node:test suites (API + starter lesson solutions)
public/
  css/shift-one.css       Shift One design system (unchanged)
  css/games.css           what the games add, using only Shift One tokens
  js/theme.js             light/dark theme, set before first paint
  js/common.js            app shell, profile, XP/levels/badges, daily challenge, sounds, toasts, modals
  js/python.js            Python runner (main thread); js/py-worker.js runs Pyodide
  js/editor.js            code editor, console and Markdown renderer
  js/lesson-view.js       renders and marks a lesson
  js/lesson-templates.js  the 10 starter lessons
  js/minisql.js           tiny SQL engine for SQL Detective
  js/questions.js         quiz bank · js/glossary.js key terms
  *.html                  one page per game, plus learn, lesson, playground, profile,
                          leaderboard, teacher, teacher-lesson, teacher-class and spec
```

To add quiz questions, append to `QUESTIONS` in `public/js/questions.js` with the spec section in `t` and the
correct answer first in `o`. To add a starter lesson, add it to `LESSON_TEMPLATES` – `npm test` will check its
solutions pass.

Not affiliated with or endorsed by OCR.
