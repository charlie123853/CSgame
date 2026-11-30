# <img src="public/img/logo.svg" alt="CSGame" width="280">

Revision games and Python lessons for **OCR GCSE (9–1) Computer Science (J277)**, built for 14–16 year olds,
with student accounts that save progress and teacher accounts for creating Python lessons and tracking classes.
An Express app with EJS views, styled with the **Shift One** design system (dark by default, with a light theme).

## What's inside

**34 games**, at least two for every section (six for network security), to a section of the [J277 specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf):

| Game | Spec | |
| --- | --- | --- |
| CPU Simulator | 1.1 | Be the control unit: run a program step by step through PC, MAR, MDR and ACC |
| CPU Race | 1.1 | Which CPU wins: clock speed, cores or cache? Then embedded systems, the parts of the CPU and Von Neumann |
| Storage Shop | 1.1–1.2 | Recommend magnetic, optical or solid-state storage, RAM, ROM and virtual memory, and work out capacities |
| Binary Invaders | 1.2 | Arcade shooter: set 8 bits to match an invader's denary or hex value |
| Binary Blaster | 1.2 | 90-second rounds on binary, hex, addition, shifts, units and file sizes |
| Pixel Decoder | 1.2 | Decode and encode 1-bit and 2-bit images, then calculate file sizes |
| Sound Studio | 1.2 | Sample a sound wave, calculate sound file sizes, and decode ASCII and Unicode |
| Packet Path | 1.3 | Guide a packet across the internet: protocols, devices, topologies, layers and addressing |
| Topology Lab | 1.3 | Star and mesh: name the topology, break a cable or device and tap who's cut off, count the cables, find the single point of failure |
| Firewall Defender | 1.4 | Deploy the right defence (firewall, encryption, validation…) before threats hit the server |
| Hack Attack | 1.4 | Protect five organisations: name the threat behind each warning sign, buy defences within a budget, then watch the attacks |
| Phish Finder | 1.4 | Click the warning signs in phishing emails, texts and web pages; phishing or genuine; phishing, blagging, shouldering or baiting |
| Password Cracker | 1.4 | Count brute-force combinations, build a password that survives the bot, and choose lockout, two-factor authentication, strong passwords or access levels |
| Malware Lab | 1.4 | Name the malware type, scan files against a signature database, predict where a worm spreads, and stop each infection |
| Threat Hunter | 1.4 | Find DoS, brute-force, SQL injection and data theft in a server log, read intercepted Wi-Fi packets, decrypt with the key, choose the fix |
| Defrag Dash | 1.5 | Defragment a disk block by block; utilities, lossy or lossless compression, and the jobs of the OS |
| Kernel Control | 1.5 | Route each request to the right operating-system function or utility before the queue overflows |
| Tech Dilemmas | 1.6 | Sort ethical, legal, cultural, environmental and privacy impacts in real scenarios; licences and the law |
| Cyber Court | 1.6 | Judge cases under the Data Protection, Computer Misuse and Copyright Acts, ethics and licences |
| Flowchart Factory | 2.1 | Abstraction, decomposition, algorithmic thinking, flowchart symbols, following flowcharts, finding errors |
| Algorithm Arena | 2.1 | Step through bubble, insertion and merge sort, binary and linear search |
| Trace Table | 2.1 | Fill in trace tables for exam-style programs; every answer comes from actually running the program |
| SQL Detective | 2.2 | Three cases (easy to hard) solved with real `SELECT … FROM … WHERE` queries, `ORDER BY`, `NOT LIKE` and brackets |
| Code Tracer | 2.2–2.3 | Predict the output of Exam Reference Language (including file handling) and find bugs |
| Data Dash | 2.2 | Data types, MOD/DIV/^, AND/OR/NOT, casting, string handling, ASCII, arrays, for loops and `random()` in Exam Reference Language, with new numbers and words every round |
| Input Gatekeeper | 2.3 | Stop bad inputs with range, type, length, presence and format checks; maintainability; authentication |
| Test Lab | 2.3 | Normal, boundary, invalid and erroneous test data, syntax and logic errors, defensive design |
| Gate Builder | 2.4 | Change the gates in a circuit to match an expression, with a live truth table |
| Logic Lab | 2.4 | AND/OR/NOT circuits with up to three inputs and their truth tables |
| IDE Detective | 2.5 | Click the parts of a mock IDE; editor, diagnostics, run-time environment, translators; compiler vs interpreter |
| Compile Clash | 2.5 | Timed sorting: compilers, interpreters and assemblers, high- and low-level languages, IDE features |
| Quiz Blitz | All | 166 timed questions, streak multipliers, 50:50, Freeze and Skip power-ups, sudden-death mode |
| Byteword | All | Wordle-style daily word from 64 spec terms, with a daily streak, statistics and practice mode |
| Keyword Match | All | Match key terms to definitions over five rounds that grow from 4 to 8 pairs |

**Engagement:** XP, levels and ranks, 59 badges, up to three stars per game, three daily quests, combos, a
daily challenge, day streaks, a results screen with your next goal and class rank, sound effects, confetti,
avatars and class leaderboards (this week, all time or per game). Anyone can play without signing up; progress is kept in the
browser until they create an account, then it's saved to the account and follows them to any device.
In every game Bit cheers from the corner (streaks, misses, stars and new bests), right answers burst with
sparkles, banners mark combos and the moment you pass your best, and 10 in a row puts you **on fire**: the screen
glows, the combo counter catches fire, and XP counts double until you miss.

**Coming back for more:**

- **This week:** each student picks a weekly XP goal (250, 500, 1,000 or 2,000). Meeting it pays a +100 XP bonus.
  The home page shows a ring filling towards the goal, the days of the week they played, and a countdown to their
  exam if they add its date.
- **The weekly league:** `/leaderboard` ranks a class by XP earned this week by default. It starts again every
  Monday, so a newcomer can top it. Students see their place on the home page ("2nd of 14 in 11X this week").
- **Your topics:** a ring for each of the 11 spec sections. Each one fills from exam marks (half), game stars
  (about a third) and Python lesson tasks (the rest).
- **Revise this next:** picks the weakest section and the one thing to do in it: a game they haven't played, exam
  questions on it (`/exam?topic=1.4`), or a Python lesson. The spec map shows the same rings.
- **Get started:** five first steps for someone new, with a +100 XP bonus for doing them all.
- **Challenge a friend:** every game's results offer a link ("Beat my 1,840 in Binary Invaders") that opens the game
  with the challenge on its banner, and celebrates when it's beaten.
- **Search:** Ctrl+K, ⌘K, "/" or the search button finds games, Python lessons, spec sections and 125 key terms.
  It shows each term's meaning, and Enter asks Bit about it.
- **On phones:** a tab bar along the bottom (Home, Games, Exam, Python, Me) keeps the main places a thumb away.
- **Flashcards** (`/flashcards`): all 125 key terms, reviewed with spaced repetition. A card you know comes back
  after 3, 7, 14 and then 30 days; one you don't comes back tomorrow. Pick a topic or do them all; the home page
  shows how many are due, there's a daily quest for them, and the spec map links each section's cards.
- **Reminder emails:** a week after a student's last visit, an email about what's waiting for them (homework,
  the topic to revise next, flashcards due, the days to their exam); teachers away for two weeks get a summary of
  their classes. See [Reminder emails](#reminder-emails).

**The game experience:** every game opens on a hero banner in its own cover art (its topic's colour, the pattern
for its kind of game and its icon on glass), with a star track showing your best and how far it is to each star.
Pressing Start brings the whole game into view. Round games show a progress track that fills green or red as you
answer, a score that counts up, a glow on the right answer and a panel explaining each one. At the end, the
results take the game's place, with gold stars, and the round's rewards (badges, a new level, quests, a new best)
gathered on the results card instead of piling up as notifications. On phones, right and wrong answers give a
short buzz while sound is on.

**Exam practice:** 83 original exam-style questions (271 parts, 559 marks) in the style of OCR J277 papers, covering
every section of both papers, at `/exam`. Every question has a level: Core (recall and short answers), Higher
(explain, apply and calculate) or Challenge (6 and 8-mark extended answers marked by level, longer programs and
multi-step problems). Students practise by topic, with the questions getting harder as they go (or starting at
Higher or Challenge), or sit a timed mini mock paper (about 15 or 30 marks, with OCR's 90-minutes-for-80-marks
timing) that mixes the levels and gets harder towards the end. Multiple-choice, conversions, calculations and truth tables are
marked automatically, with method marks for working on a wrong calculation; written answers and code are
self-marked against the mark scheme, with model answers and examiner tips. The results show marks by topic and
suggest games for weak topics. Each question's best mark is saved to the student's profile, and there's a guide to
command words (state, describe, explain, compare…).

**Practice papers:** full-length papers at `/papers`, one for each component: J277/01 Computer systems and J277/02
Computational thinking, algorithms and programming. Each is 80 marks in 1 hour 30 minutes and is laid out like an
OCR paper: scenario questions with sub-parts ((b)(i), (b)(ii)), an 8-mark extended-response question marked with an
asterisk and marked by levels (Paper 1), and Section A (50 marks) and Section B (30 marks, writing code) on Paper 2.
They're original papers written for CSGame, not OCR's: OCR's own past papers are copyright, so the page links to
them on OCR's website instead. Students sit a paper online (`/exam?paper=<id>`: in order, with a 90-minute timer and
the section shown) or print the paper and its mark scheme, and teachers can set a whole paper as homework. The
papers' questions are kept out of the question bank, so they stay unseen, but their marks count in teachers' reports.

**Python:** real Python 3 runs in the browser ([Pyodide](https://pyodide.org)). There are 30 auto-marked starter
lessons in ten topics, from `print()` to three capstone projects (a quiz game, a login system and Hangman). They
cover selection, Boolean logic, for and while loops, DIV and MOD, strings, string handling and ciphers, lists,
the standard algorithms (totals, counts, maximum and minimum), 2D lists, records, sub programs and scope, random
numbers, validation (all five checks), debugging and testing, files and data files, binary and hexadecimal, file
sizes and run-length encoding, searching and sorting (including insertion and merge sort) and translating OCR
Exam Reference Language into Python. There's also a playground. Every lesson's model solutions
are run against their tests in real Python by `npm test`.

**Design:** the site looks and feels like Apple's own apps and website. `public/css/apple.css` sits on top of
the owner's Shift One design system (`public/css/shift-one.css`, unmodified) and gives it San Francisco type
(Inter on computers without it), Apple's system colours with system blue as the accent, a light grey page with
white cards (black and dark grey in dark mode), frosted-glass bars, capsule buttons, Apple-style segmented
controls and app-style icon tiles. The site follows the device's light or dark setting until someone picks one
with the sun/moon button. There's a real landing page for visitors, a progress-first home for students, a
dashboard home for teachers, and a proper header and menu on phones. The landing page says how many teachers use
CSGame ("Trusted by 12 teachers"): the real number of teacher accounts in the database, left off until there's one.

**Banners:** every page opens on a banner of colour (`views/partials/page-head.ejs`): a game's is in its cover art,
and each section of the site has its own colour (green for Python lessons, blue for exam practice, amber for the
leaderboard…), with a few real numbers on glass where the page has them (30 lessons, 559 marks to earn). The home
page greets students and teachers on one too, with a student's level and XP. Badges are gold medals, pages fade
into each other while the sidebar stays put, and primary buttons have a soft sheen.

**Liquid Glass:** the things that float above the page use Apple's Liquid Glass material (`public/css/glass.css`):
the Ask Bit button and chat panel, the phone header (a floating glass capsule) and its menu, toasts, pop-up windows
such as "What's new", a game's score bar and combo counter, segmented controls, the lesson progress bar, the
"Trusted by" pill, and the glass on the game covers and the log-in panel. It's clear, blurred glass with light on its
rims and a sheen that follows the pointer (`public/js/glass.js`), and buttons that squash slightly when pressed.
Anyone who asks their device to reduce transparency or increase contrast gets solid surfaces instead.

**Student accounts:** anyone can create a free account at `/signup` with a name, a username, an email address
and a password. CSGame emails them a link (sent with [Resend](https://resend.com)) and they can't log in until
they've confirmed the address, so every account has a real inbox behind it; the link signs them straight in. They
can log in with their username or their email, and reset a forgotten password by email. Their XP, badges, high scores, streaks and lesson progress are saved to the account, so they
can log in on any computer and carry on. Progress made before signing up is kept. Logging out clears the
browser, so a shared school computer is safe for the next person. Students join one or more classes with a
class code (at sign-up, or later from **Learn** or **Profile**) and can leave a class without losing anything.

**Teachers** create classes with join codes, build lessons from text, runnable examples, auto-marked
exercises and quick questions (or copy a starter lesson), publish them to classes, see every student's progress
and code, reset a student's password and remove students from a class. Each class page also shows students'
scores: an exam practice heat map (each student's score in every section of the specification, with class
averages and the three weakest topics to revisit), game scores (games played, stars, badges and best score in any
game), a full report for each student (by topic, by difficulty level and game by game), and a CSV download of
everything for a spreadsheet or mark book.

More for teachers:
- **Homework with due dates:** set exam questions (by topic and level, or a paper you built), a target score in
  any game, or a Python lesson (your own or a starter lesson). Students see it on their home page and a Homework
  page, and it ticks itself off as they do it: no hand-in needed. Each piece shows how many students are done,
  started, not started or overdue, the class average for exam homework, and every student's result.
- **Exam papers** (`/teacher/papers`): build a paper from the question bank by topic, level and length (or tick
  questions yourself), then print it, print its mark scheme, or set it as homework. The printed paper has a front
  cover laid out like an OCR GCSE paper's (candidate boxes, time allowed, instructions), named for the component its
  questions come from: J277/01 Computer systems, J277/02 Computational thinking, algorithms and programming, or both.
  Saved as a PDF, it's named the same way (e.g. "J277-02 Computer Science practice paper"). The mark scheme prints
  landscape, starting with a front page, a page about the mark scheme and marking instructions (crossed-out and
  contradictory answers, calculations, code, levels of response, annotations), then OCR's table (Question, Answer, Mark, Guidance), with completed truth tables, method marks for
  calculations, and levels with indicative content for extended answers.
- **Messages:** post to the whole class, or to one student from their report. Students see them on their home
  page and Homework page.
- **Add students in bulk:** paste a list of names to create accounts with usernames and passwords, put them in
  the class, and print login cards (or download the list).
- **Class leaderboard switch:** hide rankings and other students' scores from a class. Students keep earning XP
  and badges, and the teacher still sees everything.
- **Check in with:** each class page lists students who haven't been seen for two weeks, are averaging under 40%
  in exam practice, or have overdue homework, and shows how many were active in the last 7 days.
- **Email everyone** (`/admin/email`, the site's owner only): email an announcement to every student and teacher,
  or just one group. See [Emailing everyone](#emailing-everyone).
- **Status** (`/status`, for everyone; the server's details for the site's owner only): whether the website, the
  database, email, every PM2 process and anything else you list is up, with 90 days of uptime. See
  [The status page](#the-status-page).

Anyone can create a teacher account at
`/teacher`, and a teacher only ever sees their own classes and lessons. To limit who can, set `TEACHER_SIGNUP_CODE`
(see below): teachers then need that code to sign up, and any teacher can see it on their dashboard to pass on.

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
connected. CSGame always reads the `.env` in its own folder, wherever it is started from.

**After every update, restart the server:** `git pull && npm install && pm2 restart CsGame`. The server loads its
code and compiles its page templates once, at startup, so a pull on its own changes nothing until the restart
(and a pull can't leave a running server half old, half new). When developing, start it with
`NODE_ENV=development` to see template edits without restarting.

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
| `TEACHER_SIGNUP_CODE` | *(unset)* | Optional. If set, teachers need this code to create an account (it isn't case-sensitive). |
| `RESEND_API_KEY` | *(unset)* | Your Resend API key (`re_…`), for sign-up and password emails. See below. |
| `EMAIL_FROM` | `CSGame <onboarding@resend.dev>` | Who emails come from: an address on a domain you've verified in Resend, e.g. `"CSGame <noreply@yourschool.org>"` |
| `PUBLIC_URL` | *(the address the request came to)* | The site's address, used for links in emails, e.g. `https://csgame.yourschool.org`. Set it if CSGame is behind a proxy. **Reminder emails need it**: they're sent on a timer, with no visitor's address to go by. |
| `REMINDER_EMAILS` | `on` | `off` stops [reminder emails](#reminder-emails) to people who haven't been on for a while. |
| `REMINDER_EMAILS_PER_DAY` | `50` | The most reminder emails in a day. Resend's free plan sends 100 a day, so 50 leaves room for sign-up and password emails. |
| `TRUST_PROXY` | `loopback` | Which proxies CSGame believes about a visitor's address, so that rate limits (logins, sign-ups, Bit) count per visitor rather than per proxy. The default believes a proxy on the same server, such as nginx, which must pass the address on with `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`. Behind Cloudflare and nginx, use `2` (the number of proxies); for a proxy on another machine in a private network (Docker, say), `uniquelocal`. `false` ignores the header. |
| `ADMIN_EMAIL` | *(unset)* | The email address of your teacher account, to make you the site's owner: you get **Email everyone**. Separate several with commas. Unset, nobody can. |
| `EMAIL_DNS_CHECK` | `on` | Sign-up checks that an email's domain can receive email (catching typos like `gmial.com`). `off` skips it. |
| `ANTHROPIC_API_KEY` | *(unset)* | An Anthropic API key, so Claude answers signed-in students' and teachers' questions to Bit. See [Bit, the assistant](#bit-the-assistant). |
| `BIT_MODEL` | `claude-opus-5-5` | The Claude model Bit uses. |
| `BIT_DAILY_LIMIT` | `300` | The most answers from Claude in a day, across the whole site. |
| `BIT_AI` | `on` | `off` keeps Bit on its built-in answers. |
| `STATUS_CHECKS` | *(unset)* | More services for the status page to check, e.g. `"Main site=https://yourschool.org, Nginx=systemd:nginx"`. See [The status page](#the-status-page). |
| `STATUS_PM2` | `on` | `off` leaves PM2's processes off the status page. |
| `STATUS_PUBLIC` | `on` | `off` shows the status page only to the site's owner (`ADMIN_EMAIL`). |
| `IOS_APP_URL` | *(unset)* | The iPhone app's App Store address (`https://apps.apple.com/…`), once it's published. `/app` then links to it. See [The app](#the-app). |

Real environment variables win over `.env`, so hosts that set `DATABASE_URL` for you (Railway, Render…) just work.

### Sending email with Resend

Students confirm their email address from a link CSGame sends them, and anyone can get a password-reset link by
email. CSGame sends these with [Resend](https://resend.com) (it has a free plan):

1. Sign up at resend.com, open **Domains**, add your domain (e.g. `yourschool.org`, or a subdomain like
   `mail.yourschool.org`) and add the DNS records it shows you. Wait until it says **Verified**.
2. Open **API Keys**, create a key with **Sending access**, and copy it (it starts with `re_`).
3. Add both to `.env` (older `.env` files don't have these lines yet, so add them), then `pm2 restart CsGame`:

   ```
   RESEND_API_KEY=re_your_key
   EMAIL_FROM="CSGame <noreply@yourschool.org>"
   ```

The server's log says at startup whether email is set up (`pm2 logs CsGame`). Until `RESEND_API_KEY` is set, nothing
is sent: each email, with its link, is printed in the log instead, so you can still try sign-up out. Without a
verified domain, Resend only delivers to the address you signed up to Resend with; anything else fails, and the log
says why. If a confirmation email can't be sent, the student is told to try again and no half-made account is left.

Accounts that existed before emails were needed, and students a teacher creates from the class page (**Add
students in bulk**), have no email and log in as before. Sign-ups nobody confirms within a week are deleted, which
frees their username and email again.

### Emailing everyone

The site's owner can email an announcement to every student and teacher. To make that you, put the email address
your teacher account logs in with in `.env`, then restart:

```
ADMIN_EMAIL=you@yourschool.org
```

Log in as that teacher and **Email everyone** appears in the menu (`/admin/email`). Nobody else sees it: to every
other account, and to anyone not logged in, the page and its API don't exist. The startup log says who it's set to.
Create your teacher account before you set `ADMIN_EMAIL`: teachers' addresses aren't confirmed by email, so until an
account uses that address, whoever signs up with it first would get the page. The log warns you if that's the case.

- Send to everyone, students only or teachers only. Students are emailed only if they've confirmed their address,
  so accounts made by a teacher or from before emails were needed can't be; the page shows how many.
- **Send a test to me** first to see exactly what people will get. `{name}` in the message becomes each person's name.
- Each person gets their own copy, so nobody sees anyone else's address. Replies go to your teacher account's email.
- Emails go out in batches of 100 (Resend's batch API) and the page shows progress. If Resend refuses part-way
  (say, the domain isn't verified), it stops and the page says why and how many it reached.
- Every announcement has an unsubscribe link, plus the header that gives mail apps their own Unsubscribe button.
  People who unsubscribe still get emails about their account, like password resets.

### Reminder emails

When someone hasn't been on CSGame for a while, it emails them, by itself:

- **Students** with a confirmed email get one after 7 days away and another after 21. Each is about them: homework
  due in their classes, the topic to revise next (the same as **Revise this next** on their home page), key terms
  due in their flashcards and the days to their exam, with a button straight to the most useful one.
- **Teachers** with a class get one after 14 days away and another after 42: how many of each class's students
  played in the last week, and how the latest homework is going.
- Two at most, then nothing until they're back: any visit starts the count again. Nobody away for more than 60
  days (students) or 90 days (teachers) is emailed, so old accounts aren't woken up.
- They go out between 4pm and 8pm UK time, at most `REMINDER_EMAILS_PER_DAY` a day (50 unless you set it).
- Every reminder has its own unsubscribe link (separate from announcements), and students can turn reminders and
  news on or off under **Profile**. Anyone who had unsubscribed from announcements doesn't get reminders either.

They need `RESEND_API_KEY` and `PUBLIC_URL` (the links in them have to point somewhere), and the startup log says
whether they're on. The owner's **Email everyone** page shows how many went out and has **Email me a sample**.
`REMINDER_EMAILS=off` turns them off. If CSGame runs as several processes (PM2's cluster mode), each reminder is
claimed in the database before it's sent, so nobody gets two.

### Bit, the assistant

The **Ask Bit** button in the corner of every page (and "Ask me a question" in the footer) opens a chat with Bit,
the mascot. The conversation stays in that browser tab, so it follows you from page to page; nothing anyone asks is
stored on the server.

- **Built in, with no setup:** Bit answers from CSGame's own content: what a key term means (the 125-term
  glossary), what's in a section of the specification and which games and lessons cover it, and where things are
  on the site (homework, practice papers, the playground…), with links straight there.
- **With Claude:** put an Anthropic API key in `.env` (from console.anthropic.com), run `npm install`, and restart.
  Signed-in students and teachers then get full answers from Claude, streamed as they're written: explanations,
  worked examples, quiz questions and exam technique, with links to the right CSGame games and lessons. Bit knows
  which page you're on. It writes for UK GCSE students, follows OCR J277, helps students learn rather than doing
  their homework for them, stays on Computer Science, never asks for personal details, and points anyone who says
  they're unsafe to a trusted adult and Childline. Visitors who aren't signed in keep the built-in answers.

  ```
  ANTHROPIC_API_KEY=sk-ant-your-key
  ```

  Each answer is a paid request to Anthropic. To keep the bill in check, Bit uses a cached system prompt and
  low effort, each person can ask 40 questions an hour, and the whole site gets at most `BIT_DAILY_LIMIT` (300)
  answers from Claude a day; after that Bit gives its built-in answers until midnight. `BIT_MODEL` picks the
  model (default `claude-opus-5-5`). Your section of the status page shows how many answers and tokens Bit has
  used today. If Anthropic declines a question on safety grounds, it retries on its recommended model
  (server-side fallback); if the key is wrong or Anthropic can't be reached, the log says so once and Bit
  answers from its built-in knowledge. `BIT_AI=off` turns Claude off.

### What's new (the changelog)

The first time someone who has used CSGame before opens a page after an update, a **What's new** window shows
what changed, with Bit and a "Try it" link for each change. Each browser shows it once. Someone visiting for the
first time doesn't see it, nor do the log-in, sign-up and email-link pages. Anyone who missed several updates gets
everything since their last visit (up to three updates), and items marked for teachers only show to teachers.
`/changelog` lists every update, and the footer links to it.

To announce an update, add an entry at the top of `public/js/changelog.js` and deploy:

```js
{
  id: "2026-12-01", date: "2026-12-01", title: "Christmas quiz",
  items: [
    { icon: "gamepad", title: "A festive Quiz Blitz", href: "/quiz", text: "Twelve rounds of Christmas-themed questions." },
    { icon: "school", title: "Set it as homework", href: "/teacher", for: "teachers", text: "…" },
  ],
},
```

The `id` must be later than the one below it (for a second update on the same day, add `-2`). Updates you don't
add an entry for, like bug fixes, don't show the window.

### The status page

`/status` shows whether each service on the server is up, with its uptime for each of the last 90 days and the
incidents (each time something went down) from the last 30. It's linked in the footer. Once a minute, CSGame checks:

- **CSGame:** the website (it loads its own home page), the database, and Resend if email is set up (only whether
  Resend can be reached: no email is sent).
- **Every process PM2 runs** on the server (from `pm2 jlist`): up while PM2 says it's online. A process you've
  stopped shows as down, so `pm2 delete` ones you no longer use. `STATUS_PM2=off` leaves PM2 off the page.
- **Anything else you list** in `STATUS_CHECKS`, as `Name=target` separated by commas: a web address (up if it
  answers with a status below 400), `tcp://host:port` (up if it accepts a connection) or `systemd:name` (up if
  `systemctl is-active` says active). For example:

  ```
  STATUS_CHECKS="Main site=https://yourschool.org, Nginx=systemd:nginx, Redis=tcp://127.0.0.1:6379"
  ```

Anyone can see the page. Logged in as the site's owner (`ADMIN_EMAIL`), it also shows the server's uptime, load,
memory and disk, and each PM2 process's restarts, CPU and memory; nobody else sees those. `STATUS_PUBLIC=off` hides
the whole page from everyone but the owner.

Time CSGame wasn't running (the app was stopped or the server was down) counts as downtime for the website, worked
out from when it last checked. Because the page runs on the server it watches, it can't tell anyone while the whole
server is down: for that, point a free outside monitor such as UptimeRobot at `/api/health`, which answers 200 while
CSGame and its database are working and 503 when the database isn't.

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
an empty database, it's imported: teachers, students, classes, lessons, progress and even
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
the server starts, so restart it after editing anything in `public/`. The installed app's copy (see
[The app](#the-app)) updates itself after a deploy too.

### Security notes

- Passwords are hashed with scrypt; sessions are random tokens in `HttpOnly`, `SameSite=Lax` cookies.
- Teacher accounts are open unless `TEACHER_SIGNUP_CODE` is set (it's then compared in constant time and never shown
  to students). A teacher can only see and change their own classes, lessons and students.
- Logins, registration and class joins are rate-limited; cross-site writes are rejected.
- A student's saved progress is merged, never overwritten, so two devices can't wipe each other's XP. The
  server only embeds a student's own progress in the pages they're served.
- EJS escapes everything a teacher or student types; page data for scripts is embedded as escaped JSON.
- Exercise tests run in the student's browser, so a determined student could fake a pass – fine for practice,
  not for formal assessment. Teachers can always open the code a student submitted.
- Students must confirm their email before they can log in. Links in emails are random, stored only as SHA-256
  hashes, work once, and expire (48 hours to confirm an email, 1 hour to reset a password); a new link replaces the
  old one. Opening a confirmation link only shows a **Confirm my email** button, so a mail scanner that follows
  links can't use it up or get signed in.
- "Forgot password" answers the same whether or not an account uses the address, so it can't be used to find out
  who has one. Resetting a password signs that account out everywhere else. A teacher can also reset a student's
  password from the class page.
- Students from before accounts existed (who joined with a name and PIN) are upgraded when `db.json` is imported:
  each gets a username made from their name (e.g. "Jo Bloggs" → `jobloggs`) and their PIN becomes their password.
- Only the teacher accounts named in `ADMIN_EMAIL` can email everyone; for anyone else those pages and API routes
  answer "not found". Announcements are rate-limited, and only one is sent at a time.
- All database queries use placeholders, never text pasted into SQL.

## Every screen

CSGame is built for every screen from a 320px phone to a 4K monitor. `public/css/fit.css` handles the
parts that depend on screen size:

- **Fluid sizes:** headings and page margins scale smoothly with `clamp()`, rather than jumping at a
  breakpoint.
- **Grids follow the page column:** `.main` is a size container named `page`. Grids such as the games grid
  use `@container page (…)`, so a tablet gets three games a row whether or not the sidebar is showing.
  New grids should do the same.
- **Big monitors:** from 1600px the page is wider, and from 2100px wider again, with five games a row and
  today's quests side by side.
- **Touch:** with `(pointer: coarse)`, buttons, chips, menu and footer links are at least 38–44px tall.
  Text fields use 16px text, so iPhones don't zoom in when one is tapped. `polish.js` covers the code editor
  on iPhones and iPads.
- **Phones held sideways:** with `max-height: 520px` banners shrink to one row, so the game stays on screen.

`public/js/polish.js` handles how the site feels:

- A progress bar runs along the top the moment a link is followed.
- Cards below the fold rise into view, except on game pages.
- Numbers on banners and stat cards count up.

Everything that moves is switched off for anyone who prefers reduced motion.

## The app

CSGame installs as an app on phones, tablets and computers, and the games work offline. `/app` shows how to
install it on each kind of device, with an **Install** button where the browser offers one (Chrome, Edge,
Android). The sidebar shows an install button too, and the footer links to `/app`.

- **`public/manifest.webmanifest`** gives the app's name, icons (`public/img/app-icon-*.png`, drawn from
  `app-icon.svg`), colours, shortcuts and store screenshots.
- **`public/sw.js`** is the service worker. When it installs, it saves a copy of every game, exam practice, the
  practice papers, the spec map, the profile page, "What's new" and `/offline`, with the scripts, styles and
  images they use. The list comes from `/app/offline-pages.json`. The copies are the pages as a guest sees
  them, fetched without cookies, so nobody's account is ever saved on a device. Pages always come from the
  server when it can be reached. Without a connection, the saved copy is shown, marked `data-offline-copy`.
  Then `common.js` keeps a signed-in student's progress instead of treating it as a sign-out, and it syncs to
  their account when they're next online. A page that isn't saved (Python lessons, the leaderboard, teacher
  pages) shows `/offline`. The API and Pyodide are never cached.
- **Updates:** pages link the worker as `/sw.js?v=…`, with `app.locals.appVersion`. That version is a hash of the
  styles, scripts, images, views and `sw.js`, so every deploy installs a fresh copy and removes the old one.
- **`public/js/pwa.js`** registers the worker, runs the Install buttons and shows a bar while offline. In the
  iPhone app, it also connects the native haptics, status bar and launch screen.
- **Edge to edge:** pages use `viewport-fit=cover`, and the end of `glass.css` keeps the header, menu, Bit and
  the footer clear of the notch and the home bar.

**`ios-app/`** is a native iPhone and iPad app built with Capacitor. It opens csgame.co.uk with the CSGame icon
and launch screen, haptics and offline play. It has its own `package.json`, so the server's `npm install` never
touches it. It has to be built on a Mac with Xcode; see [`ios-app/README.md`](ios-app/README.md) for building
it and putting it on the App Store.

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
`public/favicon.ico` is for older browsers. `app-icon.svg` is the square, full-bleed icon for the installed app,
and `app-icon-*.png` and the iPhone app's icon and launch screen are made from it. In pages, `views/partials/logo-mark.ejs` draws the mark inline.

**Bit**, the mascot, is the mark as a little computer: the purple tile with a face on its screen and the green
cursor for a mouth. `mascot()` in `public/js/catalog.js` draws it (in views and in the browser) in five moods:
happy, wave, cheer, think and confused. Bit waves from the home page's "Try it" game and cheers when you solve it,
greets you on the log-in and sign-up pages, looks lost on the 404 page, reacts to your stars on every results
screen and sits in the footer. It bobs, blinks and watches the pointer (still, for anyone who prefers reduced
motion), and pressing it gets a computer science joke, fact or exam tip.

## Project layout

```
server.js                 starts the HTTP server
app.js                    the Express app: EJS, headers, asset stamps, static files, Pyodide, errors
routes/pages.js           page routes (rendered with EJS); old *.html addresses redirect here
routes/api.js             JSON API under /api
lib/db.js                 MySQL connection pool, tables and connection advice
lib/legacy-import.js      the one-off import of data/db.json
lib/reports.js            students' exam and game scores for their teachers, worked out from saved progress
lib/homework.js           homework (and how far each student has got), messages and class settings
lib/mailer.js             sends email with Resend (or prints it in the log until RESEND_API_KEY is set)
lib/account-email.js      checking email addresses, one-time links (confirm email, reset password), the emails
lib/broadcast.js          "Email everyone": who the site's owner is, who it reaches, sending, unsubscribing
lib/reminders.js          reminder emails to students and teachers who haven't been on for a while
lib/status.js             the status page: checks each service once a minute and keeps 90 days of uptime
lib/bit.js                Bit, the assistant: built-in answers, and answers from Claude when ANTHROPIC_API_KEY is set
lib/topics.js             what each spec section has to master (for mastery.js), and the search index (/search.json)
lib/                      sessions, data model (model.js, rows.js), security helpers, spec map, optional teacher code
.env.example              the settings file `npm start` copies to .env
views/
  partials/               top (head + Shift One sidebar), bottom (footer + scripts), page-head
  index.ejs, account/ (log in, sign up, confirm email, reset password, unsubscribe), admin/ (email everyone), learn/, games/, teacher/, exam, papers, status, changelog, homework, playground, leaderboard, profile, spec, app (install), offline, error
public/
  css/shift-one.css       Shift One design system (unchanged)
  css/games.css           what the games add, using only Shift One tokens
  css/apple.css           the Apple-style look: colours, type, shapes and surfaces for both themes
  css/brand.css           CSGame's personality: Bit the mascot, game cover art, the home page backdrop, the footer
  css/glass.css           Liquid Glass for the things that float (linked after a page's own sheet)
  css/fit.css             how it fits every screen: fluid sizes, grids that follow the page column,
                          big monitors, touch sizes, phones held sideways (linked last)
  css/pages/*.css         what single pages add
  img/                    logo, favicon, link-preview image, app icons and the app's store screenshots
  manifest.webmanifest    the installable app: name, icons, colours, shortcuts
  sw.js                   the service worker: saves the games and revision pages for offline use
  js/catalog.js           games, badges, ranks, icons and navigation – shared by the server and browser
  js/exam-questions.js    the exam practice questions and mark schemes – shared by the server and browser
  js/exam-papers.js       the full practice papers – shared by the server and browser
  js/assistant.js         Bit's chat panel and the Ask Bit button, on every page
  js/round.js             the shared engine for round-of-challenges games (views/partials/round.ejs)
  js/fun.js               the arcade layer on every game: Bit's cheers, sparkles, combo banners, "on fire" at 10 in a row
  js/glass.js             the light on Liquid Glass follows the pointer
  js/pwa.js               the app: registers sw.js, Install buttons, the offline bar, the iPhone app's haptics
  js/polish.js            how it feels: the bar along the top while a page loads, cards rising into view,
                          numbers counting up, and no zooming in on iPhone text fields
  js/goals.js             the weekly goal and exam countdown, the class's weekly league, "Get started", challenge links
  js/mastery.js           topic mastery rings and "Revise this next" (home page and spec map)
  js/mastery-core.js      the mastery working-out, shared with the server's reminder emails
  js/flashcards.js        the flashcards page · js/flashcards-core.js its spaced repetition (shared with the server)
  js/search.js            search: games, lessons, spec sections and key terms (Ctrl+K)
  js/changelog.js         the updates "What's new" and /changelog show – add one at the top for each update
  js/paper-print.js       prints a paper and its mark scheme (the paper builder and the practice papers page)
  js/common.js            hydrates the sidebar; profile, account sync, XP/levels/badges, daily challenge, sounds, toasts
  js/progress-merge.js    merges two copies of a player's progress – shared by the server and browser
  js/pages/*.js           the script for each page that needs one
  js/python.js, py-worker.js   Python runner (Pyodide in a worker)
  js/editor.js            code editor, console and Markdown renderer
  js/lesson-view.js       renders and marks a lesson
  js/lesson-templates.js  the 30 starter lessons
  js/minisql.js           tiny SQL engine for SQL Detective
  js/questions.js         quiz bank · js/glossary.js key terms
tests/                    node:test suites
ios-app/                  the iPhone and iPad app (Capacitor, built on a Mac with Xcode; see its README)
```

Pages are rendered on the server, including everything that depends on who is signed in: the teacher
dashboard, class pages, the student's class lessons, the leaderboard and lesson content. Each player's XP,
badges and high scores live in their browser (filled in by `common.js`). For a signed-in student the server
embeds their saved progress in each page; `common.js` merges it with the browser's copy
(`public/js/progress-merge.js`, shared with the server) and sends changes back to `/api/account/progress`.

### URLs

`/` home · `/quiz`, `/invaders`, … one per game · `/learn` and `/learn/:slug` starter lessons ·
`/lessons/:id` a class lesson · `/playground` · `/leaderboard` · `/profile` · `/spec` · `/signup` · `/login` · `/verify-email` · `/forgot-password` · `/reset-password` · `/unsubscribe` · `/admin/email` (the site's owner) ·
`/teacher` · `/teacher/classes/:id` · `/teacher/lessons/:id` (editor) · `/teacher/lessons/:id/preview` ·
`/app` (install the app) · `/offline` (shown by the app with no connection) · `/app/offline-pages.json` ·
`/search.json` · `/exam?topic=1.4` (a section's exam questions) · `/leaderboard?board=week|all|<game>` ·
`/<game>?beat=1840&by=Sam` (a challenge)

To add quiz questions, append to `QUESTIONS` in `public/js/questions.js` with the spec section in `t` and the
correct answer first in `o`. To add a starter lesson, add it to `LESSON_TEMPLATES` – `npm test` will check its
solutions pass.

Not affiliated with or endorsed by OCR.
