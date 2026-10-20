// Runs every starter lesson's model solution against its tests using real Python (Pyodide).
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const PYODIDE_DIR = path.join(__dirname, "..", "node_modules", "pyodide");
const { LESSON_TEMPLATES } = require("../public/js/lesson-templates.js");

const normalise = text => String(text ?? "").replace(/\r\n/g, "\n").split("\n").map(l => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");

test("lesson templates are well formed", () => {
  const slugs = new Set();
  for (const lesson of LESSON_TEMPLATES) {
    assert.ok(!slugs.has(lesson.slug), `duplicate slug ${lesson.slug}`);
    slugs.add(lesson.slug);
    const ids = new Set();
    for (const s of lesson.sections) {
      assert.ok(!ids.has(s.id), `${lesson.slug}: duplicate section id ${s.id}`);
      ids.add(s.id);
      if (s.type === "exercise") assert.ok(s.tests.length && s.solution, `${lesson.slug}/${s.id} needs tests and a solution`);
      if (s.type === "question") assert.ok(s.answer >= 0 && s.answer < s.options.length);
    }
  }
});

test("every model solution passes its tests", { skip: !fs.existsSync(path.join(PYODIDE_DIR, "pyodide.js")) && "pyodide not installed" }, async () => {
  const { loadPyodide } = await import(path.join(PYODIDE_DIR, "pyodide.mjs"));
  const py = await loadPyodide({ indexURL: PYODIDE_DIR + path.sep });
  let out = "", queue = [];
  const dec = new TextDecoder();
  py.setStdout({ write: buf => { out += dec.decode(buf); return buf.length; } });
  py.globals.set("__csg_read", () => (queue.length ? queue.shift() : null));
  py.runPython(`
import builtins, sys
def __csg_input(prompt=""):
    sys.stdout.flush()
    line = __csg_read(str(prompt))
    if line is None:
        raise EOFError("no more input")
    return line
builtins.input = __csg_input
`);
  for (const lesson of LESSON_TEMPLATES) {
    for (const s of lesson.sections.filter(x => x.type === "exercise")) {
      for (const [i, t] of s.tests.entries()) {
        out = "";
        queue = t.input ? t.input.split("\n") : [];
        const globals = py.globals.get("dict")();
        await py.runPythonAsync(s.solution, { globals, filename: "main.py" });
        py.runPython("import sys; sys.stdout.flush()");
        globals.destroy();
        assert.equal(normalise(out), normalise(t.expected), `${lesson.slug}/${s.id} test ${i + 1}`);
      }
    }
    for (const s of lesson.sections.filter(x => x.type === "example")) {
      out = "";
      queue = [];
      await py.runPythonAsync(s.code, { globals: py.globals.get("dict")(), filename: "main.py" });
      assert.ok(out.length > 0, `${lesson.slug}/${s.id} example prints something`);
    }
  }
});
