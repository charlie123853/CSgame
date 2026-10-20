// Runs Python (Pyodide) off the main thread so a long loop can't freeze the page.
// Messages in:  init { indexURL, interrupt?, stdin? }, run { code, mode: "queue"|"interactive", stdin, echo }
// Messages out: ready, init-error, stdout, stderr, input, done { ok, output, error }
/* global loadPyodide */
let pyodide = null;
let stdinFlag = null, stdinData = null;
let mode = "queue", queue = [], echo = true, output = "";
const outDecoder = new TextDecoder(), errDecoder = new TextDecoder();

function emit(text) {
  if (!text) return;
  output += text;
  postMessage({ type: "stdout", text });
}

// Called by Python's input(). Returns the line, or null for "no more input".
function readInput(prompt) {
  prompt = String(prompt ?? "");
  if (mode === "queue") {
    if (echo) emit(prompt);
    if (!queue.length) return null;
    const line = queue.shift();
    if (echo) emit(line + "\n");
    return line;
  }
  emit(prompt);
  Atomics.store(stdinFlag, 0, 0);
  postMessage({ type: "input" });
  Atomics.wait(stdinFlag, 0, 0);
  const n = Atomics.load(stdinFlag, 0);
  if (n < 0) return null;
  // The main thread stores length + 1 so that an empty line can be told apart from "waiting".
  const line = new TextDecoder().decode(stdinData.slice(0, n - 1));
  output += line + "\n";
  return line;
}

function cleanError(message) {
  const lines = String(message).split("\n");
  const start = lines.findIndex(l => l.includes('File "main.py"'));
  if (start === -1) return lines.filter(Boolean).slice(-2).join("\n");
  return ["Traceback (most recent call last):", ...lines.slice(start)].join("\n").trim();
}

self.onmessage = async e => {
  const msg = e.data;
  if (msg.type === "init") {
    try {
      importScripts(msg.indexURL + "pyodide.js");
      pyodide = await loadPyodide({ indexURL: msg.indexURL });
      if (msg.interrupt) pyodide.setInterruptBuffer(msg.interrupt);
      if (msg.stdin) {
        stdinFlag = new Int32Array(msg.stdin, 0, 1);
        stdinData = new Uint8Array(msg.stdin, 4);
      }
      pyodide.setStdout({ write: buf => { emit(outDecoder.decode(buf, { stream: true })); return buf.length; } });
      pyodide.setStderr({ write: buf => { postMessage({ type: "stderr", text: errDecoder.decode(buf, { stream: true }) }); return buf.length; } });
      pyodide.globals.set("__csg_read", readInput);
      pyodide.runPython(`
import builtins, sys
def __csg_input(prompt=""):
    sys.stdout.flush()
    line = __csg_read(str(prompt))
    if line is None:
        raise EOFError("input() was called but there was no more input to read")
    return line
builtins.input = __csg_input
`);
      postMessage({ type: "ready", version: pyodide.version });
    } catch (err) {
      postMessage({ type: "init-error", error: String(err && err.message || err) });
    }
    return;
  }

  if (msg.type === "run") {
    mode = msg.mode;
    queue = msg.stdin ? String(msg.stdin).replace(/\r\n/g, "\n").split("\n") : [];
    if (queue.length && queue[queue.length - 1] === "") queue.pop();
    echo = msg.echo !== false;
    output = "";
    const globals = pyodide.globals.get("dict")();
    globals.set("__name__", "__main__");
    let result;
    try {
      // Synchronous on purpose: input() blocks on shared memory, and an interrupt then
      // surfaces as a normal error instead of being logged by the async event loop.
      pyodide.runPython(msg.code, { globals, filename: "main.py" });
      result = { ok: true };
    } catch (err) {
      result = { ok: false, error: cleanError(err && err.message || err) };
    } finally {
      try { pyodide.runPython("import sys\nsys.stdout.flush()\nsys.stderr.flush()"); } catch {}
      globals.destroy();
    }
    postMessage({ type: "done", ...result, output });
  }
};
