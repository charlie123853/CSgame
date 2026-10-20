// Shared helpers: site header/footer, best-score storage, random utilities.
const GAMES = [
  { id: "quiz", href: "quiz.html", name: "Quiz Blitz", icon: "⚡" },
  { id: "binary", href: "binary.html", name: "Binary Blaster", icon: "🔢" },
  { id: "logic", href: "logic.html", name: "Logic Lab", icon: "🔌" },
  { id: "algorithms", href: "algorithms.html", name: "Algorithm Arena", icon: "📊" },
  { id: "tracer", href: "tracer.html", name: "Code Tracer", icon: "🧾" },
  { id: "match", href: "match.html", name: "Keyword Match", icon: "🧩" },
];

function renderChrome(activeId) {
  const header = document.createElement("header");
  header.className = "site";
  header.innerHTML =
    `<a class="brand" href="index.html">CS<span>Game</span></a><nav>` +
    GAMES.map(g => `<a href="${g.href}" class="${g.id === activeId ? "active" : ""}">${g.icon} ${g.name}</a>`).join("") +
    `<a href="spec.html" class="${activeId === "spec" ? "active" : ""}">📋 Spec map</a></nav>`;
  document.body.prepend(header);

  const footer = document.createElement("footer");
  footer.innerHTML =
    "Revision games for OCR GCSE (9–1) Computer Science J277. Not affiliated with or endorsed by OCR.";
  document.body.append(footer);
}

function getBest(id) {
  try { return Number(localStorage.getItem("csgame-best-" + id)) || 0; } catch { return 0; }
}

// Saves the score if it beats the stored best; returns true when it is a new record.
function saveBest(id, score) {
  if (score <= getBest(id)) return false;
  try { localStorage.setItem("csgame-best-" + id, String(score)); } catch {}
  return true;
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function showFeedback(el, ok, html) {
  el.className = "feedback show " + (ok ? "good" : "bad");
  el.innerHTML = html;
}

function hideFeedback(el) {
  el.className = "feedback";
  el.innerHTML = "";
}
