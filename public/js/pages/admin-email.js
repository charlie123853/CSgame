// Email everyone: write an announcement, send yourself a test, send it, and watch it go out.
const data = pageData();
const form = document.getElementById("announce-form");
const errorEl = document.getElementById("form-error");
const sendBtn = document.getElementById("send"), testBtn = document.getElementById("test");
const AUDIENCE_NAMES = { all: "everyone", students: "all students", teachers: "all teachers" };
let summary = data.summary, sent = data.sent, audience = "all", busy = false, polling = null;

const counts = () => ({ all: summary.students + summary.teachers, students: summary.students, teachers: summary.teachers });
const people = n => `${fmtNum(n)} ${n === 1 ? "person" : "people"}`;

function drawCounts() {
  const n = counts();
  for (const b of document.querySelectorAll("#audience [data-audience]")) {
    b.setAttribute("aria-pressed", String(b.dataset.audience === audience));
    b.querySelector("[data-count]").textContent = fmtNum(n[b.dataset.audience]);
  }
  document.querySelector("[data-count-students]").textContent = fmtNum(summary.students);
  document.querySelector("[data-count-teachers]").textContent = fmtNum(summary.teachers);
  document.querySelector("[data-count-unreachable]").textContent = fmtNum(summary.noEmail + summary.optedOut);
  document.querySelector("[data-unreachable-meta]").textContent = `${fmtNum(summary.noEmail)} without a confirmed email · ${fmtNum(summary.optedOut)} unsubscribed`;
  const sending = sent.some(a => a.status === "sending");
  document.querySelector("[data-send-label]").textContent = sending ? "Sending…" : `Send to ${people(n[audience])}`;
  sendBtn.disabled = busy || sending || !n[audience];
  testBtn.disabled = busy;
}

function statusBadge(a) {
  if (a.status === "sending") return `<span class="badge badge--accent">Sending · ${fmtNum(a.sent)} of ${fmtNum(a.recipients)}</span>`;
  if (a.status === "sent") return `<span class="badge badge--success">Sent to ${people(a.sent)}</span>`;
  return `<span class="badge badge--danger">Stopped · ${fmtNum(a.sent)} of ${fmtNum(a.recipients)} sent</span>`;
}

function drawSent() {
  document.getElementById("sent-empty").classList.toggle("hidden", sent.length > 0);
  document.getElementById("sent").innerHTML = sent.map(a => `<li class="announce__item">
    <details${a.status !== "sent" ? " open" : ""}>
      <summary><span class="announce__item-text"><b>${escapeHtml(a.subject)}</b>
        <span class="announce__item-meta">To ${escapeHtml(AUDIENCE_NAMES[a.audience] || a.audienceName)} · ${timeAgo(a.createdAt)}${a.from ? ` · ${escapeHtml(a.from)}` : ""}</span></span>${statusBadge(a)}</summary>
      ${a.status === "sending" ? `<div class="progress progress--sm"><div style="width:${a.recipients ? Math.round(a.sent / a.recipients * 100) : 0}%"></div></div>` : ""}
      ${a.error ? `<p class="announce__error">${escapeHtml(a.error)}</p>` : ""}
      <div class="announce__body">${escapeHtml(a.body)}</div>
    </details></li>`).join("");
}

function draw() { drawCounts(); drawSent(); }

// While something is sending, check on it every couple of seconds.
function poll() {
  if (polling || !sent.some(a => a.status === "sending")) return;
  polling = setInterval(async () => {
    try {
      ({ announcements: sent, summary } = await Api.call("GET", "/api/admin/announcements"));
      draw();
      if (!sent.some(a => a.status === "sending")) {
        clearInterval(polling); polling = null;
        const last = sent[0];
        if (last?.status === "sent") toast(`Sent to ${people(last.sent)}`, { icon: "mail" });
        else if (last) toast("The announcement stopped before it reached everyone. See Sent for why.", { icon: "alert", kind: "info", ms: 6000 });
      }
    } catch {}
  }, 2000);
}

document.getElementById("audience").onclick = e => {
  const b = e.target.closest("[data-audience]");
  if (b) { audience = b.dataset.audience; drawCounts(); }
};

const content = () => ({ audience, subject: form.elements.subject.value, message: form.elements.message.value });

testBtn.onclick = async () => {
  if (!form.reportValidity()) return;
  errorEl.textContent = "";
  busy = true; drawCounts();
  try {
    const res = await Api.call("POST", "/api/admin/announcements", { ...content(), test: true });
    toast(data.configured ? `Test sent to ${escapeHtml(res.email)}` : "Test printed in the server log (RESEND_API_KEY isn't set)", { icon: "mail" });
  } catch (err) {
    errorEl.textContent = err.message;
  }
  busy = false; drawCounts();
};

form.onsubmit = async e => {
  e.preventDefault();
  errorEl.textContent = "";
  const { subject } = content(), n = counts()[audience];
  const ok = await confirmDialog(`Email ${people(n)}?`,
    `“${escapeHtml(subject.trim())}” goes to ${AUDIENCE_NAMES[audience]} straight away. It can't be unsent, so send yourself a test first if you haven't.`, "Send");
  if (!ok) return;
  busy = true; drawCounts();
  try {
    const { announcement } = await Api.call("POST", "/api/admin/announcements", content());
    sent = [announcement, ...sent];
    form.reset();
  } catch (err) {
    errorEl.textContent = err.message;
  }
  busy = false; draw(); poll();
};

draw();
poll();

// Reminder emails: send yourself what a student's looks like, filled in with made-up progress.
const sampleBtn = document.getElementById("reminder-sample");
sampleBtn?.addEventListener("click", async () => {
  const note = document.getElementById("reminder-sample-note");
  sampleBtn.disabled = true;
  note.textContent = "Sending…";
  try {
    const r = await Api.call("POST", "/api/admin/reminders/sample", {});
    note.textContent = data.configured ? `Sent to ${r.email}.` : "Printed in the server's log (RESEND_API_KEY isn't set).";
  } catch (err) {
    note.textContent = err.message;
  } finally {
    sampleBtn.disabled = false;
  }
});
