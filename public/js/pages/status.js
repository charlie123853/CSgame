// The status page: draws each service's state and 90 days of uptime from the server's summary,
// and refreshes it every minute.
const $ = id => document.getElementById(id);
const REFRESH_MS = 60_000;
let data = pageData();

const fmtPct = n => (n === null ? "–" : `${n === 100 || n === 0 ? n : n.toFixed(2)}%`);
const fmtDay = day => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const fmtTime = ms => new Date(ms).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
function fmtDuration(ms) {
  const m = Math.max(1, Math.round(ms / 60000));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60), d = Math.floor(h / 24);
  return d ? `${d} day${d === 1 ? "" : "s"} ${h % 24} hr` : `${h} hr${m % 60 ? ` ${m % 60} min` : ""}`;
}
const fmtBytes = n => (n >= 1e12 ? `${(n / 1e12).toFixed(1)} TB` : n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : `${Math.round(n / 1e6)} MB`);
// A day's bar: green when it was (all but) always up, amber for a short outage, red for a long one.
const barLevel = p => (p === null ? "none" : p >= 99.9 ? "up" : p >= 95 ? "partial" : "down");

function stateOf(s) {
  if (s.ok === null) return { cls: "unknown", text: "Waiting for a check" };
  return s.ok ? { cls: "up", text: "Up" } : { cls: "down", text: "Down" };
}

function serviceHTML(s) {
  const st = stateOf(s);
  const timing = s.latency !== null ? `${s.latency} ms` : "";
  const detail = [s.detail, timing].filter(Boolean).map(escapeHtml).join(" · ");
  const bars = s.bars.map(b => {
    const tip = b.pct === null ? `${fmtDay(b.day)}: no data` : `${fmtDay(b.day)}: ${fmtPct(b.pct)} up${b.down ? ` (about ${fmtDuration(b.down * 60000)} down)` : ""}`;
    return `<i data-level="${barLevel(b.pct)}" title="${tip}"></i>`;
  }).join("");
  return `<li class="st-service" data-state="${st.cls}">
    <div class="st-service__head">
      <span class="st-dot" aria-hidden="true"></span>
      <div class="st-service__text"><div class="st-service__name">${escapeHtml(s.name)} <span class="sr-only">${st.text}</span></div>
        <div class="st-service__detail">${s.ok === null ? st.text : detail || st.text}</div></div>
      <div class="st-service__uptime"><b>${fmtPct(s.uptime)}</b><span>${data.days}-day uptime</span></div>
    </div>
    <div class="st-bars" role="img" aria-label="${escapeHtml(s.name)}: ${fmtPct(s.uptime)} uptime over the last ${data.days} days">${bars}</div>
    <div class="st-bars__axis" aria-hidden="true"><span class="st-axis--long">${data.days} days ago</span><span class="st-axis--short">30 days ago</span><span>Today</span></div>
  </li>`;
}

function drawOverall() {
  const el = $("overall");
  el.dataset.state = data.overall;
  $("overall-title").textContent = data.overall === "unknown" ? "Checking…"
    : data.overall === "up" ? "All systems operational"
    : data.down === 1 ? "1 service is down" : `${data.down} services are down`;
  $("overall-meta").textContent = data.checkedAt
    ? `${data.total} service${data.total === 1 ? "" : "s"} · Last checked ${timeAgo(data.checkedAt)} · Checked every minute`
    : "The first checks run as soon as the server starts.";
  el.querySelector(".st-overall__icon").innerHTML = icon(data.overall === "up" ? "check-circle" : data.overall === "down" ? "alert" : "clock", 22);
}

function drawGroups() {
  $("groups").innerHTML = data.groups.length ? data.groups.map(g => `<section class="page-section" aria-label="${escapeHtml(g.name)}">
      <div class="pane-head"><div class="pane-head__text"><h2 class="pane-head__title">${escapeHtml(g.name)}</h2></div></div>
      <ul class="st-services card">${g.services.map(serviceHTML).join("")}</ul></section>`).join("")
    : '<div class="empty empty--card card mt-3"><div class="empty__title">No checks yet</div><div class="empty__body">Each service appears here after its first check.</div></div>';
  if (data.historyMissing) $("groups").insertAdjacentHTML("afterbegin", `<div class="notice mt-3">${icon("alert", 18)}<span class="notice__text">The database can't be reached, so the history isn't shown. The latest checks are below.</span></div>`);
}

function drawIncidents() {
  $("incidents").innerHTML = data.incidents.length ? data.incidents.map(i => {
    const ongoing = i.endedAt === null;
    return `<li class="st-incident" data-ongoing="${ongoing}">
      <span class="st-dot" aria-hidden="true"></span>
      <div class="st-incident__text"><div class="st-incident__title"><b>${escapeHtml(i.service)}</b> ${ongoing ? "is down" : "was down"}</div>
        <div class="st-incident__detail">${escapeHtml(i.detail)}</div></div>
      <div class="st-incident__when">${ongoing ? `Since ${fmtTime(i.startedAt)} · <b>${fmtDuration(Date.now() - i.startedAt)}</b>` : `${fmtTime(i.startedAt)} · <b>${fmtDuration(i.endedAt - i.startedAt)}</b>`}</div>
    </li>`;
  }).join("") : `<li class="st-incident st-incident--none">${icon("check", 16)} No incidents in the last 30 days.</li>`;
}

function drawServer() {
  const box = $("server");
  if (!box || !data.server) return;
  const s = data.server, used = (t, f) => (t ? Math.round(((t - f) / t) * 100) : 0);
  const memUsed = used(s.memory.total, s.memory.free), diskUsed = s.disk ? used(s.disk.total, s.disk.free) : null;
  const cell = (label, svg, value, meta, pct) => `<div class="stat-strip__item"><div class="stat-strip__label">${icon(svg, 14)} ${label}</div>
    <div class="stat-strip__value">${value}</div><div class="stat-strip__meta">${meta}</div>
    ${pct === undefined ? "" : `<div class="progress progress--sm${pct >= 90 ? " st-high" : ""}"><div style="width:${pct}%"></div></div>`}</div>`;
  box.innerHTML = `<div class="stat-strip">
      ${cell("Server up for", "clock", fmtDuration(s.uptime * 1000), `CSGame for ${fmtDuration(s.appUptime * 1000)}`)}
      ${cell("Load", "cpu", s.load[0], `${s.load.join(" · ")} over 1, 5, 15 min · ${s.cpus} CPU${s.cpus === 1 ? "" : "s"}`)}
      ${cell("Memory", "database", `${memUsed}%`, `${fmtBytes(s.memory.total - s.memory.free)} of ${fmtBytes(s.memory.total)} used`, memUsed)}
      ${s.disk ? cell("Disk", "hard-drive", `${diskUsed}%`, `${fmtBytes(s.disk.free)} free of ${fmtBytes(s.disk.total)}`, diskUsed) : cell("Disk", "hard-drive", "–", "Couldn't read the disk")}
    </div>
    <p class="st-host muted t-footnote">${escapeHtml(s.hostname)} · ${escapeHtml(s.platform)} · Node ${escapeHtml(s.node)}</p>
    ${s.pm2Error ? `<div class="notice notice--quiet mt-2">${icon("info", 18)}<span class="notice__text">${escapeHtml(s.pm2Error)}</span></div>` : ""}
    ${s.bit ? `<div class="notice notice--quiet mt-2">${icon("lightbulb", 18)}<span class="notice__text"><b>Bit today:</b> ${s.bit.ai
      ? `${s.bit.answers} of ${s.bit.limit} answers from Claude (${escapeHtml(s.bit.model)}): ${fmtNum(s.bit.input + s.bit.cached)} tokens in (${fmtNum(s.bit.cached)} from the cache), ${fmtNum(s.bit.output)} out. ${s.bit.builtIn} built-in answers${s.bit.errors ? `, ${s.bit.errors} failed` : ""}.`
      : `${s.bit.builtIn} built-in answers. ${s.bit.keySet && !s.bit.sdkInstalled ? "ANTHROPIC_API_KEY is set but the SDK isn't installed: run npm install." : "Set ANTHROPIC_API_KEY for answers from Claude."}`}</span></div>` : ""}
    ${s.invalidChecks.length ? `<div class="notice mt-2">${icon("alert", 18)}<span class="notice__text">Ignored in STATUS_CHECKS: ${s.invalidChecks.map(e => `<code>${escapeHtml(e)}</code>`).join(", ")}. Use Name=https://…, Name=tcp://host:port or Name=systemd:unit.</span></div>` : ""}
    ${s.pm2.length ? `<div class="table-wrap mt-3"><table class="table st-pm2"><thead><tr><th>PM2 process</th><th>Status</th><th>Running for</th><th>Restarts</th><th>CPU</th><th>Memory</th></tr></thead>
      <tbody>${s.pm2.map(p => `<tr><td><b>${escapeHtml(p.name)}</b>${p.instances > 1 ? ` <span class="muted">×${p.instances}</span>` : ""}</td>
        <td><span class="st-chip" data-state="${p.online ? "up" : "down"}">${escapeHtml(p.status)}</span></td>
        <td>${p.online && p.startedAt ? fmtDuration(Date.now() - p.startedAt) : "–"}</td><td>${p.restarts}</td>
        <td>${Math.round(p.cpu)}%</td><td>${fmtBytes(p.memory)}</td></tr>`).join("")}</tbody></table></div>` : ""}`;
}

function draw() { drawOverall(); drawGroups(); drawIncidents(); drawServer(); }

async function refresh() {
  try { data = await Api.call("GET", "/api/status"); draw(); } catch {}
}

draw();
setInterval(refresh, REFRESH_MS);
// "Last checked" ages between refreshes.
setInterval(drawOverall, 15_000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
