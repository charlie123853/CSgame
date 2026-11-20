// Search everything: games, Python lessons, spec sections, key terms (with their meaning, so search
// answers "what's a firewall?" by itself) and pages. Opens from the search button, Ctrl+K / Cmd+K or "/".
// Games and pages come from catalog.js; lessons, sections and key terms from /search.json
// (lib/topics.js), fetched the first time search opens.
(() => {
"use strict";
const version = (document.currentScript?.src.match(/[?&]v=([^&]+)/) || [])[1] || "";
let index = null, loading = null, box = null, active = -1, items = [], returnTo = null;

const load = () => (loading ??= fetch(`/search.json${version ? `?v=${version}` : ""}`).then(r => r.json()).then(d => { index = d; }).catch(() => { loading = null; }));

const norm = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// How well a query matches: the title counts most, then the start of any word, then anywhere; then the
// smaller print. Every word of a longer query has to be there somewhere.
function score(q, title, extra = "") {
  const t = norm(title), e = norm(extra);
  if (!q) return 0;
  if (t === q) return 100;
  if (t.startsWith(q)) return 90;
  if (new RegExp(`(^|[^a-z0-9])${escRe(q)}`).test(t)) return 75;
  if (t.includes(q)) return 60;
  const words = q.split(/\s+/).filter(Boolean);
  if (words.length > 1 && words.every(w => `${t} ${e}`.includes(w))) return 45;
  if (e.includes(q)) return 30;
  return 0;
}

const specText = spec => (spec === "All" ? "All topics" : `Spec ${spec}`);
function results(raw) {
  const q = norm(raw.trim());
  const role = document.body.dataset.role;
  const pages = navFor(role === "guest" ? null : role).flatMap(g => g.links).filter((l, i, all) => all.findIndex(x => x.href === l.href) === i);
  if (!q) {
    const daily = dailyChallenge();
    return [
      { group: "Suggested", title: `Today's challenge: ${daily.game.name}`, sub: daily.text, href: daily.game.href, svg: daily.game.svg, topic: daily.game.topic },
      ...["/exam", "/papers", "/learn", "/spec"].map(h => pages.find(p => p.href === h)).filter(Boolean)
        .map(p => ({ group: "Suggested", title: p.name, href: p.href, svg: p.svg })),
    ];
  }
  const groups = [
    ["Games", 5, playableGames().map(g => ({ s: score(q, g.name, `${g.blurb} ${g.spec} ${g.cat}`), title: g.name, sub: `${specText(g.spec)} · ${g.blurb}`, href: g.href, svg: g.svg, topic: g.topic }))],
    ["Python lessons", 4, (index?.lessons || []).map(l => ({ s: score(q, l.title, `${l.summary} ${l.spec} python`), title: l.title, sub: `Spec ${l.spec} · ${l.summary}`, href: `/learn/${l.slug}`, svg: "terminal" }))],
    ["Topics", 4, (index?.sections || []).map(x => ({ s: Math.max(score(q, x.name), x.code.startsWith(q) ? 95 : 0), title: `${x.code} ${x.name}`, sub: "Its games, lessons and exam questions", href: `/spec#spec-${x.code}`, svg: "map" }))],
    ["Key terms", 4, (index?.terms || []).map(t => ({ s: score(q, t.term, t.def) - (score(q, t.term) ? 0 : 10), title: t.term, sub: t.def, term: true, spec: t.spec, svg: "lightbulb" }))],
    ["Pages", 4, pages.map(p => ({ s: score(q, p.name), title: p.name, href: p.href, svg: p.svg }))],
  ];
  return groups.flatMap(([group, max, list]) => list.filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, max).map(x => ({ ...x, group })));
}

function open() {
  if (box) return;
  // Focus goes back here when search closes.
  returnTo = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
  load().then(() => { if (box) draw(); });
  box = document.createElement("div");
  box.className = "finder is-open";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Search CSGame");
  box.innerHTML = `<div class="finder__panel">
      <div class="finder__bar">${icon("search", 19)}
        <input class="finder__input" type="search" placeholder="Search games, lessons, topics and key terms" autocomplete="off" spellcheck="false"
          role="combobox" aria-expanded="true" aria-controls="search-results" aria-autocomplete="list" aria-label="Search">
        <button type="button" class="finder__close" data-search-close aria-label="Close search">Esc</button></div>
      <div class="finder__results" id="search-results" role="listbox" aria-label="Results"></div>
      <div class="finder__foot"><span><kbd>↑</kbd><kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span><kbd>Esc</kbd> to close</span></div>
    </div>`;
  document.body.append(box);
  document.documentElement.classList.add("finder-open");
  const input = box.querySelector(".finder__input");
  input.addEventListener("input", draw);
  input.addEventListener("keydown", onKey);
  box.addEventListener("mousedown", e => { if (e.target === box) close(); });
  box.addEventListener("keydown", onBoxKey);
  box.querySelector("[data-search-close]").onclick = close;
  box.addEventListener("click", e => {
    const el = e.target instanceof Element ? e.target.closest("[data-i]") : null;
    if (el) { e.preventDefault(); go(items[Number(el.dataset.i)]); }
  });
  draw();
  input.focus();
}
function close() {
  if (!box) return;
  box.remove();
  box = null;
  document.documentElement.classList.remove("finder-open");
  const back = returnTo;
  returnTo = null;
  if (back && back.isConnected) back.focus({ preventScroll: true });
}
// Keyboard anywhere in the dialog: Escape closes it, and Tab goes round its own controls rather
// than wandering into the page behind.
function onBoxKey(e) {
  if (e.defaultPrevented) return;
  if (e.key === "Escape") { e.preventDefault(); close(); return; }
  if (e.key !== "Tab") return;
  const stops = [...box.querySelectorAll("input, button, a[href]")].filter(el => el.offsetParent !== null);
  if (!stops.length) return;
  const first = stops[0], last = stops[stops.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function draw() {
  if (!box) return;
  const q = box.querySelector(".finder__input").value;
  items = results(q);
  active = items.length ? 0 : -1;
  const list = box.querySelector(".finder__results");
  if (!items.length) {
    list.innerHTML = `<div class="finder__empty">${loading && !index ? "Searching…" : `Nothing found for “${escapeHtml(q.trim())}”.`}
      ${q.trim() && window.BitAssistant ? `<button type="button" class="btn btn--secondary btn--sm" data-search-bit>${icon("help", 15)} Ask Bit instead</button>` : ""}</div>`;
    list.querySelector("[data-search-bit]")?.addEventListener("click", () => { const text = q.trim(); close(); window.BitAssistant.ask(text); });
    return;
  }
  let group = "";
  list.innerHTML = items.map((x, i) => {
    const head = x.group !== group ? `<div class="finder__group" role="presentation">${escapeHtml((group = x.group))}</div>` : "";
    return `${head}<a class="finder__item${x.term ? " finder__item--term" : ""}" id="search-${i}" role="option" data-i="${i}" href="${x.href || "#"}"${i === active ? ' aria-selected="true"' : ""}>
      <span class="icon-tile icon-tile--sm"${x.topic ? ` data-topic="${x.topic}"` : ""} aria-hidden="true">${icon(x.svg || "arrow", 16)}</span>
      <span class="finder__text"><span class="finder__title">${escapeHtml(x.title)}${x.term ? ` <span class="spec-tag">${escapeHtml(x.spec)}</span>` : ""}</span>${x.sub ? `<span class="finder__sub">${escapeHtml(x.sub)}</span>` : ""}</span>
      <span class="finder__go" aria-hidden="true">${x.term ? "Ask Bit" : icon("arrow", 15)}</span></a>`;
  }).join("");
  mark();
}
function mark() {
  box.querySelectorAll(".finder__item").forEach(el => el.setAttribute("aria-selected", String(Number(el.dataset.i) === active)));
  const input = box.querySelector(".finder__input");
  if (active >= 0) {
    input.setAttribute("aria-activedescendant", `search-${active}`);
    box.querySelector(`#search-${active}`)?.scrollIntoView({ block: "nearest" });
  } else input.removeAttribute("aria-activedescendant");
}
function onKey(e) {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if (!items.length) return;
    active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    mark();
  } else if (e.key === "Enter") {
    e.preventDefault();
    if (items[active]) go(items[active]);
  } else if (e.key === "Escape") { e.preventDefault(); close(); }
}
// A key term asks Bit what it means; anything else is a page.
function go(x) {
  if (!x) return;
  if (x.term) {
    close();
    if (window.BitAssistant) window.BitAssistant.ask(`What is ${x.title}?`);
    else location.href = `/spec#spec-${x.spec}`;
    return;
  }
  close();
  if (x.href.startsWith("/#") && location.pathname === "/") { location.hash = x.href.slice(1); return; }
  location.href = x.href;
}

document.addEventListener("click", e => {
  if (e.target instanceof Element && e.target.closest("[data-search-open]")) { e.preventDefault(); open(); }
});
document.addEventListener("keydown", e => {
  const typing = e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable='true']");
  if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey) && !e.altKey) { e.preventDefault(); box ? close() : open(); }
  else if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !box && !document.querySelector(".modal.is-open")) { e.preventDefault(); open(); }
});
// The shortcut shown on the search button: ⌘K on a Mac, Ctrl K elsewhere.
const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
document.querySelectorAll("[data-search-key]").forEach(el => { el.textContent = mac ? "⌘K" : "Ctrl K"; });
window.Search = { open, close };
})();
