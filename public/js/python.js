// Main-thread side of the Python runner. Loads Pyodide in a worker – from this server
// if it was installed with `npm install`, otherwise from the jsDelivr CDN – and runs code.
const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";

const Python = (() => {
  // Cross-origin isolation (set by server.js) gives us shared memory, which lets input()
  // pause for typing and lets Stop interrupt a running loop without restarting Python.
  const isolated = self.crossOriginIsolated === true;
  const interrupt = isolated ? new Uint8Array(new SharedArrayBuffer(1)) : null;
  const stdinSab = isolated ? new SharedArrayBuffer(4 + 65536) : null;
  const stdinFlag = isolated ? new Int32Array(stdinSab, 0, 1) : null;
  const stdinData = isolated ? new Uint8Array(stdinSab, 4) : null;

  let worker = null, booting = null, indexURL = null, current = null, pendingInit = null, status = "idle";
  const listeners = new Set();

  function setStatus(s, detail) {
    status = s;
    listeners.forEach(fn => { try { fn(s, detail); } catch {} });
  }

  async function findIndexURL() {
    try {
      const res = await fetch("/pyodide/pyodide.js", { method: "HEAD", cache: "no-store" });
      if (res.ok) return new URL("/pyodide/", location.href).href;
    } catch {}
    return PYODIDE_CDN;
  }

  function boot() {
    if (booting) return booting;
    if (location.protocol === "file:") return Promise.reject(new Error("Python needs the site to be served over http – run `npm start` and open http://localhost:1001."));
    setStatus("loading");
    booting = (async () => {
      indexURL ??= await findIndexURL();
      worker = new Worker("/js/py-worker.js");
      worker.onmessage = onMessage;
      worker.onerror = e => pendingInit?.reject(new Error(e.message || "The Python worker failed to start."));
      await new Promise((resolve, reject) => {
        pendingInit = { resolve, reject };
        worker.postMessage({ type: "init", indexURL, interrupt, stdin: stdinSab });
      });
      pendingInit = null;
      setStatus("ready");
    })();
    booting.catch(err => {
      worker?.terminate();
      worker = null;
      booting = null;
      setStatus("error", err.message);
    });
    return booting;
  }

  function onMessage(e) {
    const m = e.data;
    if (m.type === "ready") return pendingInit?.resolve();
    if (m.type === "init-error") return pendingInit?.reject(new Error(indexURL === PYODIDE_CDN
      ? "Couldn't download Python. Check your internet connection, or ask your teacher to run the CSGame server with `npm install`."
      : m.error));
    if (!current) return;
    if (m.type === "stdout") { current.output += m.text; current.onStdout?.(m.text); }
    else if (m.type === "stderr") current.onStderr?.(m.text);
    else if (m.type === "input") {
      current.waitingInput = true;
      Promise.resolve(current.onInput ? current.onInput() : null).then(text => {
        if (!current?.waitingInput) return;
        current.waitingInput = false;
        if (text !== null && text !== undefined) current.output += text + "\n";
        provideInput(text);
      });
    } else if (m.type === "done") {
      const stopped = current.stopped;
      let error = m.error;
      if (stopped && error && /KeyboardInterrupt|EOFError/.test(error)) error = null;
      finish({ ok: m.ok, output: m.output, error, stopped });
    }
  }

  function provideInput(text) {
    if (!stdinFlag) return;
    if (text === null || text === undefined) {
      Atomics.store(stdinFlag, 0, -1);
    } else {
      const bytes = new TextEncoder().encode(String(text)).slice(0, 65535);
      stdinData.set(bytes);
      Atomics.store(stdinFlag, 0, bytes.length + 1);
    }
    Atomics.notify(stdinFlag, 0);
  }

  function finish(result) {
    if (!current) return;
    clearTimeout(current.timer);
    clearTimeout(current.killTimer);
    const resolve = current.resolve;
    current = null;
    if (worker) setStatus("ready");
    resolve(result);
  }

  // Restarting the worker is the reliable way to stop code when we can't interrupt it.
  function restart(reason) {
    worker?.terminate();
    worker = null;
    booting = null;
    const out = current?.output || "";
    finish({ ok: false, output: out, stopped: reason, error: reason === "timeout" ? "Your program took too long to finish. Is there an infinite loop?" : null });
    setStatus("idle");
  }

  return {
    get isolated() { return isolated; },
    get status() { return status; },
    get usingCdn() { return indexURL === PYODIDE_CDN; },
    onStatus(fn) { listeners.add(fn); fn(status); return () => listeners.delete(fn); },
    boot,
    // Runs code. With interactive + onInput (and isolation), input() waits for onInput();
    // otherwise input() reads lines from `stdin`.
    async run(code, { stdin = "", interactive = false, echo = true, onStdout, onStderr, onInput, timeout = 0 } = {}) {
      if (current) this.stop();
      await boot();
      return new Promise(resolve => {
        current = { resolve, onStdout, onStderr, onInput, output: "", waitingInput: false };
        if (interrupt) interrupt[0] = 0;
        const live = interactive && isolated && typeof onInput === "function";
        setStatus("running");
        worker.postMessage({ type: "run", code, mode: live ? "interactive" : "queue", stdin, echo });
        if (timeout) current.timer = setTimeout(() => this.stop("timeout"), timeout);
      });
    },
    stop(reason = "stopped") {
      if (!current) return;
      current.stopped = reason;
      if (interrupt) {
        interrupt[0] = 2;
        if (current.waitingInput) { current.waitingInput = false; provideInput(null); }
        current.killTimer = setTimeout(() => restart(reason), 1500);
      } else {
        restart(reason);
      }
    },
    get running() { return Boolean(current); },
  };
})();

// Plain-English help for the errors beginners hit most.
function explainPythonError(error) {
  if (!error) return "";
  const last = error.trim().split("\n").pop();
  const tips = [
    [/IndentationError|unindent|expected an indented block/, "Check your indentation: code inside an if, for, while or def must be indented by 4 spaces, and lines in the same block must line up."],
    [/SyntaxError: '\(' was never closed|was never closed/, "A bracket or quote was opened but never closed."],
    [/SyntaxError: expected ':'/, "Lines starting with if, elif, else, for, while and def must end with a colon (:)."],
    [/SyntaxError: invalid syntax\. Maybe you meant '==' or ':='/, "Use == to compare values. A single = stores a value in a variable."],
    [/SyntaxError/, "Python couldn't understand this line. Look for a missing colon, bracket, quote or a typo near the ^ marker."],
    [/NameError: name '(.+)' is not defined/, m => `Python doesn't know "${m[1]}". Check the spelling (capitals matter), and make sure the variable is given a value before it's used. Text needs quotes.`],
    [/TypeError: can only concatenate str \(not "(int|float)"\) to str/, "You can't join text and a number with +. Convert the number with str(), or use a comma in print()."],
    [/TypeError: unsupported operand type\(s\) for [-+*/]: '(int|float)' and 'str'|'str' and '(int|float)'/, "One of these values is text. input() always gives text – convert it with int() or float() first."],
    [/ValueError: invalid literal for int\(\)/, "int() was given something that isn't a whole number. Check the input."],
    [/ZeroDivisionError/, "You can't divide by zero. Check the value you're dividing by."],
    [/IndexError: list index out of range/, "That index doesn't exist. Lists start at index 0, so the last item of a list of 5 is index 4."],
    [/EOFError/, "Your program asked for more input than it was given. Add another line to the input box."],
    [/AttributeError/, "That method doesn't exist for this type of value. Check the spelling, and whether you need brackets ()."],
    [/RecursionError/, "A function keeps calling itself without stopping."],
  ];
  for (const [re, tip] of tips) {
    const m = error.match(re);
    if (m) return typeof tip === "function" ? tip(m) : tip;
  }
  return last;
}

// Compares program output with what a test expects, ignoring trailing spaces and blank lines.
function normaliseOutput(text) {
  return String(text ?? "").replace(/\r\n/g, "\n").split("\n").map(l => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");
}
