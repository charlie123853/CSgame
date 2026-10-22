// A lightweight Python code editor (textarea + highlighted overlay), an output console,
// and a small, safe Markdown renderer used for lesson text.

const PY_KEYWORDS = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case".split(" "));
const PY_BUILTINS = new Set("print input int float str bool len range list dict set tuple abs min max sum round sorted reversed enumerate zip open type isinstance ord chr map filter any all".split(" "));

function escapeCode(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlightPython(code) {
  const re = /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|[rRbBfF]{0,2}"(?:\\.|[^"\\\n])*"?|[rRbBfF]{0,2}'(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+|[\s\S])/g;
  let out = "", m, prevWord = "";
  while ((m = re.exec(code))) {
    const [t, comment, string, number, word] = m;
    if (comment) out += `<span class="tk-c">${escapeCode(t)}</span>`;
    else if (string) out += `<span class="tk-s">${escapeCode(t)}</span>`;
    else if (number) out += `<span class="tk-n">${t}</span>`;
    else if (word) {
      if (PY_KEYWORDS.has(word)) out += `<span class="tk-k">${word}</span>`;
      else if (prevWord === "def" || prevWord === "class") out += `<span class="tk-f">${word}</span>`;
      else if (PY_BUILTINS.has(word)) out += `<span class="tk-b">${word}</span>`;
      else out += word;
      prevWord = word;
    } else out += escapeCode(t);
  }
  return out;
}

function createEditor(container, { value = "", onRun, onChange, minLines = 5, label = "Python code" } = {}) {
  container.classList.add("editor");
  container.innerHTML = `<div class="editor__gutter" aria-hidden="true"></div>
    <div class="editor__body"><pre class="editor__hl" aria-hidden="true"><code></code></pre>
    <textarea class="editor__input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea></div>`;
  const ta = container.querySelector("textarea");
  const hl = container.querySelector(".editor__hl code");
  const pre = container.querySelector(".editor__hl");
  const gutter = container.querySelector(".editor__gutter");
  ta.setAttribute("aria-label", label + ". Tab indents; press Escape then Tab to leave the editor.");
  ta.value = value;
  let escaped = false;

  function sync() {
    const lines = ta.value.split("\n").length;
    hl.innerHTML = highlightPython(ta.value) + "\n";
    gutter.innerHTML = Array.from({ length: Math.max(lines, minLines) }, (_, i) => `<div>${i + 1}</div>`).join("");
    container.style.setProperty("--lines", Math.max(lines, minLines));
    pre.style.transform = `translateX(${-ta.scrollLeft}px)`;
  }

  function insert(text) {
    ta.focus();
    if (!document.execCommand("insertText", false, text)) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, "end");
      ta.dispatchEvent(new Event("input"));
    }
  }

  // Applies fn to every line touched by the selection, keeping the lines selected.
  function editLines(fn) {
    const v = ta.value;
    const start = v.lastIndexOf("\n", ta.selectionStart - 1) + 1;
    let end = v.indexOf("\n", ta.selectionEnd - (ta.selectionEnd > ta.selectionStart && v[ta.selectionEnd - 1] === "\n" ? 1 : 0));
    if (end === -1) end = v.length;
    const block = v.slice(start, end).split("\n").map(fn).join("\n");
    ta.setSelectionRange(start, end);
    insert(block);
    ta.setSelectionRange(start, start + block.length);
  }

  ta.addEventListener("input", () => { sync(); onChange?.(ta.value); });
  ta.addEventListener("scroll", () => { pre.style.transform = `translateX(${-ta.scrollLeft}px)`; });
  ta.addEventListener("keydown", e => {
    if (e.key === "Escape") { escaped = true; return; }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); onRun?.(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key === "/") {
      e.preventDefault();
      const v = ta.value;
      const start = v.lastIndexOf("\n", ta.selectionStart - 1) + 1;
      const allCommented = v.slice(start, ta.selectionEnd || start + 1).split("\n").filter(l => l.trim()).every(l => l.trim().startsWith("#"));
      editLines(l => allCommented ? l.replace(/^(\s*)# ?/, "$1") : l.trim() ? l.replace(/^(\s*)/, "$1# ") : l);
      return;
    }
    if (e.key === "Tab") {
      if (escaped) { escaped = false; return; }
      e.preventDefault();
      const multi = ta.value.slice(ta.selectionStart, ta.selectionEnd).includes("\n");
      if (e.shiftKey) editLines(l => l.replace(/^ {1,4}/, ""));
      else if (multi) editLines(l => "    " + l);
      else insert("    ");
      return;
    }
    escaped = false;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const v = ta.value;
      const lineStart = v.lastIndexOf("\n", ta.selectionStart - 1) + 1;
      const before = v.slice(lineStart, ta.selectionStart);
      let indent = before.match(/^\s*/)[0];
      if (/:\s*(#.*)?$/.test(before)) indent += "    ";
      else if (/^\s*(return|break|continue|pass)\b/.test(before)) indent = indent.slice(0, Math.max(0, indent.length - 4));
      insert("\n" + indent);
      return;
    }
    if (e.key === "Backspace" && ta.selectionStart === ta.selectionEnd) {
      const v = ta.value;
      const lineStart = v.lastIndexOf("\n", ta.selectionStart - 1) + 1;
      const before = v.slice(lineStart, ta.selectionStart);
      if (before.length && /^ +$/.test(before) && before.length % 4 === 0) {
        e.preventDefault();
        ta.setSelectionRange(ta.selectionStart - 4, ta.selectionStart);
        insert("");
      }
    }
  });
  sync();
  return {
    get value() { return ta.value; },
    set value(v) { ta.value = v; sync(); },
    focus: () => ta.focus(),
    textarea: ta,
  };
}

// The output panel. write() streams text; ask() shows an inline box for input().
// `empty` is HTML shown while there is no output (default: the element's data-placeholder).
function createConsole(el, { empty } = {}) {
  el.classList.add("console");
  el.setAttribute("role", "log");
  el.setAttribute("aria-live", "polite");
  const placeholder = empty ?? escapeCode(el.dataset.placeholder || "Output will appear here.");
  function clear() { el.innerHTML = `<span class="console__placeholder">${placeholder}</span>`; }
  function write(text, cls = "") {
    el.querySelector(".console__placeholder")?.remove();
    const span = document.createElement("span");
    if (cls) span.className = cls;
    span.textContent = text;
    el.append(span);
    el.scrollTop = el.scrollHeight;
  }
  clear();
  return {
    clear,
    write,
    note(text, cls = "console__note") { write((el.textContent && !el.textContent.endsWith("\n") && !el.querySelector(".console__placeholder") ? "\n" : "") + text + "\n", cls); },
    ask() {
      el.querySelector(".console__placeholder")?.remove();
      return new Promise(resolve => {
        const input = document.createElement("input");
        input.className = "console__input";
        input.setAttribute("aria-label", "Type input for your program and press Enter");
        input.autocomplete = "off";
        input.spellcheck = false;
        el.append(input);
        input.focus();
        el.scrollTop = el.scrollHeight;
        input.addEventListener("keydown", e => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          const value = input.value;
          input.remove();
          write(value + "\n", "console__typed");
          resolve(value);
        });
        input.cancel = () => { input.remove(); resolve(null); };
        el._pendingInput = input;
      });
    },
    cancelInput() { el._pendingInput?.cancel?.(); el._pendingInput = null; },
  };
}

// One line of Markdown: `code`, **bold**, *italic* and [links](https://…). Escaped first, so it's safe.
function renderInline(s) {
  const codes = [];
  let out = escapeHtml(String(s ?? "")).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  out = out.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<i>$2</i>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
}

// Markdown subset: # headings, paragraphs, - and 1. lists, inline marks (above) and ``` code
// blocks. Everything is escaped first, so it's safe. A heading with n #s becomes h(n + headingShift),
// never h1: a lesson page passes { headingShift: 0 } so its "## Loops" sections are h2s.
function renderMarkdown(src, { headingShift = 1 } = {}) {
  const lines = String(src || "").replace(/\r\n/g, "\n").split("\n");
  const inline = renderInline;
  let html = "";
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (/^```/.test(line.trim())) {
      const code = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i].trim())) code.push(lines[i++]);
      i++;
      html += `<pre class="code">${highlightPython(code.join("\n"))}</pre>`;
    } else if (/^#{1,3}\s/.test(line)) {
      const level = Math.min(6, Math.max(2, line.match(/^#+/)[0].length + headingShift));
      html += `<h${level}>${inline(line.replace(/^#+\s*/, ""))}</h${level}>`;
      i++;
    } else if (/^\s*[-*]\s+/.test(line)) {
      html += "<ul>";
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) html += `<li>${inline(lines[i++].replace(/^\s*[-*]\s+/, ""))}</li>`;
      html += "</ul>";
    } else if (/^\s*\d+\.\s+/.test(line)) {
      html += "<ol>";
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) html += `<li>${inline(lines[i++].replace(/^\s*\d+\.\s+/, ""))}</li>`;
      html += "</ol>";
    } else if (!line.trim()) {
      i++;
    } else {
      const para = [];
      while (i < lines.length && lines[i].trim() && !/^(```|#{1,3}\s|\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i])) para.push(lines[i++]);
      html += `<p>${inline(para.join(" "))}</p>`;
    }
  }
  return html;
}
