// Bit, the assistant: the "Ask Bit" button on every page opens a chat panel. Questions go to
// /api/bit, which streams the answer back as lines of JSON (lib/bit.js). The conversation is kept in
// this tab (sessionStorage), so it follows you from page to page, and nowhere else.
(() => {
  const STORE = "csgame-bit-chat", HIDDEN = "csgame-bit-hidden", MAX_KEPT = 30, MAX_CHARS = 500;
  const ai = document.body.dataset.bit === "ai";
  const signedIn = document.body.dataset.role !== "guest";
  const load = () => { try { return JSON.parse(sessionStorage.getItem(STORE)) || []; } catch { return []; } };
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(chat.slice(-MAX_KEPT))); } catch {} };
  let chat = load(), panel = null, busy = false, controller = null;

  // --- Markdown, using the lessons' renderer (editor.js, loaded the first time it's needed) ---------
  // Checked when it's first needed, not now: a lesson page loads editor.js after this script.
  let mdReady = null;
  function loadMarkdown() {
    if (!mdReady && typeof renderMarkdown === "function") mdReady = Promise.resolve();
    if (!mdReady) {
      mdReady = new Promise(resolve => {
        const s = document.createElement("script");
        const common = document.querySelector('script[src*="/js/common.js"]');
        s.src = common ? common.src.replace("/js/common.js", "/js/editor.js") : "/js/editor.js";
        s.onload = s.onerror = () => resolve();
        document.head.append(s);
      });
    }
    return mdReady;
  }
  // Links to CSGame's own pages ([Binary Invaders](/invaders)) become links; renderMarkdown only links https:// addresses.
  function md(src) {
    const links = [];
    const text = String(src).replace(/\[([^\]\n]{1,80})\]\((\/[\w\-./#?=&%]*)\)/g, (_, label, href) => { links.push([label, href]); return `\u0001${links.length - 1}\u0001`; });
    const html = typeof renderMarkdown === "function" ? renderMarkdown(text) : `<p>${escapeHtml(text).replace(/\n/g, "<br>")}</p>`;
    return html.replace(/\u0001(\d+)\u0001/g, (_, i) => `<a class="link" href="${escapeHtml(links[i][1])}">${escapeHtml(links[i][0])}</a>`);
  }

  // --- Suggestions for an empty chat, partly from the page you're on --------------------------------
  function suggestions() {
    const game = GAMES.find(g => g.href === location.pathname);
    const spec = game && game.spec !== "All" ? game.spec : null;
    const list = [];
    if (spec) list.push(ai ? `Explain ${SPEC_SECTIONS[spec].toLowerCase()} simply` : `Tell me about ${spec} ${SPEC_SECTIONS[spec]}`);
    list.push("What is virtual memory?");
    if (ai) list.push("Give me a quick quiz question", "How do I answer a 6-mark question?");
    else list.push("Where are the practice papers?");
    if (document.body.dataset.role === "student") list.push("Where's my homework?");
    list.push("Tell me a joke");
    return list.slice(0, 5);
  }

  // --- The panel -------------------------------------------------------------------------------------
  const face = mood => mascotSVG({ mood, size: 40 });
  function build() {
    panel = document.createElement("section");
    panel.className = "bit-panel";
    panel.id = "bit-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-labelledby", "bit-title");
    panel.innerHTML = `
      <header class="bit-panel__head">
        <span class="bit-panel__face" data-bit-face>${face("wave")}</span>
        <div class="bit-panel__title"><h2 id="bit-title">Bit</h2><p>Your Computer Science helper</p></div>
        <button type="button" class="bit-panel__icon" data-bit-new title="New chat" aria-label="Start a new chat">${icon("refresh", 17)}</button>
        <button type="button" class="bit-panel__icon" data-bit-close title="Close" aria-label="Close Bit">${icon("x", 18)}</button>
      </header>
      <div class="bit-panel__log" data-bit-log aria-live="polite"></div>
      <form class="bit-panel__form" data-bit-form>
        <textarea data-bit-input rows="1" maxlength="${MAX_CHARS}" placeholder="${ai ? "Ask about anything in Computer Science…" : "Ask what a term means, or about a topic…"}" aria-label="Your question for Bit"></textarea>
        <button type="submit" class="bit-panel__send" aria-label="Send">${icon("arrow", 18)}</button>
      </form>
      <p class="bit-panel__note">${ai ? "Bit is an AI and can make mistakes. Check important things with your teacher. Don't share personal details."
        : signedIn ? "Bit answers from CSGame's glossary and spec map." : `Bit answers from CSGame's glossary and spec map. <a class="link" href="/login">Log in</a> for more.`}</p>
      <div class="bit-panel__hide"><button type="button" class="link-btn" data-bit-hide>Hide the Ask Bit button</button></div>`;
    document.body.append(panel);
    panel.querySelector("[data-bit-close]").onclick = close;
    panel.querySelector("[data-bit-new]").onclick = () => { controller?.abort(); chat = []; save(); draw(); input().focus(); };
    panel.querySelector("[data-bit-hide]").onclick = () => {
      try { localStorage.setItem(HIDDEN, "1"); } catch {}
      close();
      launcher.hidden = true;
      toast("Hidden. Bit is still in the footer: press <b>Ask Bit a question</b>.", { icon: "info" });
    };
    const box = input();
    box.addEventListener("input", grow);
    box.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); panel.querySelector("[data-bit-form]").requestSubmit(); }
    });
    panel.querySelector("[data-bit-form]").onsubmit = e => {
      e.preventDefault();
      const q = box.value.trim();
      if (!q || busy) return;
      box.value = "";
      grow();
      ask(q);
    };
    // Typing to Bit mustn't also play the game underneath (most games listen for keys on the whole page).
    for (const type of ["keydown", "keyup", "keypress"]) panel.addEventListener(type, e => e.stopPropagation());
    panel.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }
  const input = () => panel.querySelector("[data-bit-input]");
  const log = () => panel.querySelector("[data-bit-log]");
  function grow() { const b = input(); b.style.height = "auto"; b.style.height = `${Math.min(120, b.scrollHeight)}px`; }
  const setFace = mood => { const f = panel?.querySelector("[data-bit-face]"); if (f) f.innerHTML = face(mood); };

  function messageHTML(m) {
    if (m.role === "user") return `<div class="bit-msg bit-msg--you"><div class="bit-msg__body">${escapeHtml(m.content).replace(/\n/g, "<br>")}</div></div>`;
    return `<div class="bit-msg bit-msg--bit"><div class="bit-msg__body prose">${md(m.content)}</div>${linksHTML(m.links)}</div>`;
  }
  const linksHTML = links => (links?.length ? `<div class="bit-msg__links">${links.map(l => `<a class="chip-link" href="${escapeHtml(l.href)}">${escapeHtml(l.label)} ${icon("arrow", 12)}</a>`).join("")}</div>` : "");

  function draw() {
    const name = document.querySelector(".sidebar .identity__name, [data-identity-name]")?.textContent?.trim();
    const first = name && signedIn ? name.split(" ")[0] : "";
    log().innerHTML = chat.length ? chat.map(messageHTML).join("") : `
      <div class="bit-msg bit-msg--bit"><div class="bit-msg__body prose"><p>Hi${first ? ` ${escapeHtml(first)}` : ""}! I'm <b>Bit</b>. ${ai
        ? "Ask me anything in GCSE Computer Science: what a term means, how an algorithm works, or a question you're stuck on."
        : "Ask me what a key term means, which game helps with a topic, or where to find something on CSGame."}</p></div></div>
      <div class="bit-panel__chips">${suggestions().map(s => `<button type="button" class="bit-chip" data-bit-suggest>${escapeHtml(s)}</button>`).join("")}</div>`;
    log().querySelectorAll("[data-bit-suggest]").forEach(b => { b.onclick = () => ask(b.textContent); });
    log().scrollTop = log().scrollHeight;
  }

  // --- Asking --------------------------------------------------------------------------------------
  async function ask(question) {
    busy = true;
    chat.push({ role: "user", content: question.slice(0, MAX_CHARS) });
    save();
    draw();
    const el = document.createElement("div");
    el.className = "bit-msg bit-msg--bit is-waiting";
    el.innerHTML = `<div class="bit-msg__body prose"><span class="bit-typing" aria-label="Bit is thinking"><i></i><i></i><i></i></span></div>`;
    log().append(el);
    log().scrollTop = log().scrollHeight;
    setFace("think");
    const reply = { role: "assistant", content: "", links: [] };
    let frame = 0, refused = false;
    const paint = () => {
      frame = 0;
      el.classList.remove("is-waiting");
      el.innerHTML = `<div class="bit-msg__body prose">${md(reply.content)}</div>${linksHTML(reply.links)}`;
      const lg = log();
      if (lg.scrollHeight - lg.scrollTop - lg.clientHeight < 120) lg.scrollTop = lg.scrollHeight;
    };
    controller = new AbortController();
    try {
      await loadMarkdown();
      const res = await fetch("/api/bit", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
        body: JSON.stringify({ messages: chat.filter(m => m.content).map(({ role, content }) => ({ role, content })), path: location.pathname }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Bit couldn't answer just now.");
      }
      const reader = res.body.getReader(), decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let nl;
        while ((nl = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, nl);
          buffer = buffer.slice(nl + 1);
          if (!line.trim()) continue;
          const ev = JSON.parse(line);
          if (ev.t === "text") reply.content += ev.v;
          else if (ev.t === "links") reply.links = ev.v;
          else if (ev.t === "refusal") { refused = true; reply.content = "Sorry, I can't help with that one. Try asking about it another way, or ask your teacher."; }
          else if (ev.t === "error") throw new Error(ev.message);
          if (!frame) frame = requestAnimationFrame(paint);
        }
      }
      if (frame) cancelAnimationFrame(frame);
      paint();
      if (!reply.content) throw new Error("Bit couldn't answer just now.");
      chat.push(reply);
      save();
      setFace(refused ? "confused" : "happy");
      Sfx.play("click");
    } catch (err) {
      if (err.name === "AbortError") { el.remove(); return; }
      el.classList.remove("is-waiting");
      el.innerHTML = `<div class="bit-msg__body bit-msg__error">${escapeHtml(err.message || "Bit couldn't answer just now.")}</div>`;
      chat.pop(); // the question goes back in the box, so it can be sent again
      save();
      input().value = question;
      grow();
      setFace("confused");
    } finally {
      busy = false;
      controller = null;
    }
  }

  // --- Opening and closing ---------------------------------------------------------------------------
  function open() {
    // The panel is made the first time Bit opens; only then does the button point at it.
    if (!panel) { build(); launcher.setAttribute("aria-controls", panel.id); }
    draw();
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add("is-open"));
    launcher.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("bit-is-open");
    input().focus({ preventScroll: true });
  }
  function close() {
    if (!panel) return;
    panel.classList.remove("is-open");
    launcher.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("bit-is-open");
    setTimeout(() => { if (!panel.classList.contains("is-open")) panel.hidden = true; }, 200);
    if (!launcher.hidden) launcher.focus({ preventScroll: true });
  }

  const launcher = document.createElement("button");
  launcher.type = "button";
  launcher.className = "bit-launcher";
  launcher.setAttribute("aria-haspopup", "dialog");
  launcher.setAttribute("aria-expanded", "false");
  launcher.innerHTML = `${mascotSVG({ mood: "happy", size: 34 })}<span>Ask Bit</span>`;
  try { launcher.hidden = localStorage.getItem(HIDDEN) === "1"; } catch {}
  launcher.onclick = () => (panel && !panel.hidden && panel.classList.contains("is-open") ? close() : open());
  document.body.append(launcher);

  // "Ask Bit a question" in the footer opens Bit, and brings the button back if it was hidden.
  document.addEventListener("click", e => {
    if (!e.target.closest("[data-open-bit]")) return;
    e.preventDefault();
    try { localStorage.removeItem(HIDDEN); } catch {}
    launcher.hidden = false;
    open();
  });
  window.BitAssistant = { open, close, ask: q => { open(); ask(q); } };
})();
