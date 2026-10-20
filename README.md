# CSGame

Browser revision games for **OCR GCSE (9–1) Computer Science (J277)**. Every game is mapped to the
[J277 specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf).

| Game | What you do | Spec |
| --- | --- | --- |
| ⚡ Quiz Blitz | Timed multiple choice (160+ questions) with explanations and a per-topic breakdown | 1.1–1.6, 2.1–2.5 |
| 🔢 Binary Blaster | 90-second rounds: binary/denary/hex, binary addition and overflow, shifts, units, image and sound file sizes | 1.2 |
| 🔌 Logic Lab | Read generated AND/OR/NOT circuits (up to 3 inputs): complete truth tables, match expressions, predict outputs | 2.4 |
| 📊 Algorithm Arena | Be the computer for bubble, insertion and merge sort, binary and linear search | 2.1 |
| 🧾 Code Tracer | Predict the output of generated OCR Exam Reference Language programs; find syntax and logic errors | 2.2, 2.3 |
| 🧩 Keyword Match | Pair key terms with definitions against the clock | 1.1–1.6, 2.1–2.5 |

`spec.html` shows which games cover each part of the specification.

## Running it

It is a static site with no build step or dependencies — open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

It can be hosted as-is on GitHub Pages (Settings → Pages → deploy from branch, root folder).
Best scores are saved in the browser's `localStorage`.

## Project layout

```
index.html, quiz.html, binary.html, logic.html, algorithms.html, tracer.html, match.html, spec.html
css/style.css        shared styles
js/common.js         header/footer, best scores, random helpers
js/questions.js      quiz question bank (first option is the correct answer)
js/glossary.js       key terms for Keyword Match
js/binary.js, logic.js, algorithms.js, tracer.js   game logic
```

To add quiz questions, append to `QUESTIONS` in `js/questions.js` with the spec section in `t` and the
correct answer as the first entry of `o`.

Not affiliated with or endorsed by OCR.
