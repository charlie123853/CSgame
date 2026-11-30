const $ = id => document.getElementById(id);
$("reset").innerHTML = `${icon("trash", 15)} Reset all progress`;

function render() {
  const p = Profile.get();
  $("name").value = p.name;
  $("avatars").innerHTML = AVATARS.map(a => `<button type="button" aria-pressed="${a === p.avatar}" aria-label="Avatar ${a}">${a}</button>`).join("");
  const games = Object.values(p.games);
  const tiles = [
    ["star", "Total XP", fmtNum(p.xp), "earned so far", ""],
    ["flame", "Best combo", p.bestCombo || 0, "right in a row", "stat--warning"],
    ["calendar", "Day streak", p.streak.count || 0, "days in a row", "stat--success"],
    ["gamepad", "Games played", games.reduce((n, g) => n + (g.plays || 0), 0), "rounds finished", "stat--quiet"],
  ];
  $("stats").innerHTML = tiles.map(([ic, label, value, meta, cls]) => `<div class="stat ${cls}"><div class="stat__label">${icon(ic)} ${label}</div><div class="stat__meta">${meta}</div><div class="stat__value">${value}</div></div>`).join("");
  const earned = BADGES.filter(b => p.badges[b.id]).length;
  $("badge-count").textContent = `${earned} of ${BADGES.length}`;
  $("badges").innerHTML = BADGES.map(b => {
    const at = p.badges[b.id];
    return `<div class="badge-tile ${at ? "badge-tile--earned" : "badge-tile--locked"}" title="${at ? "Unlocked " + new Date(at).toLocaleDateString("en-GB") : "Locked"}">
      <span class="medal medal--lg" aria-hidden="true">${icon(b.svg || "award", 26)}${at ? "" : `<span class="medal__lock">${icon("lock", 11)}</span>`}</span>
      <div class="badge-tile__name">${b.name}</div><div class="badge-tile__desc">${b.desc}</div>
      ${at ? `<span class="badge badge--success">${icon("check", 12)} Unlocked</span>` : `<span class="badge">${icon("lock", 12)} Locked</span>`}</div>`;
  }).join("");
  $("bests").innerHTML = GAMES.map(g => {
    const r = p.games[g.id];
    return `<tr><td><a class="best-game" href="${g.href}"><span class="icon-tile icon-tile--sm" data-topic="${g.topic}" aria-hidden="true">${icon(g.svg, 14)}</span><b>${g.name}</b></a></td><td><span class="spec-tag">${g.spec}</span></td><td>${r?.best ? fmtNum(r.best) : "<span class='muted'>–</span>"}</td><td>${r?.plays ? r.plays + "×" : "<span class='muted'>Not yet</span>"}</td></tr>`;
  }).join("");
  Arcade._refreshIdentity();
}

$("avatars").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  Profile.get().avatar = b.textContent;
  Profile.save();
  Sfx.play("click");
  render();
};
$("name").addEventListener("change", e => {
  const name = e.target.value.trim().slice(0, 30);
  if (!name) { e.target.value = Profile.get().name; return; }
  Profile.get().name = name;
  Profile.save();
  Arcade._refreshIdentity();
  toast("Name saved");
});
$("reset").onclick = async () => {
  const where = Account.signedIn ? "on your account" : "in this browser";
  if (!await confirmDialog("Reset all progress?", `Your XP, level, badges, streak, high scores and starter-lesson progress ${where} will be wiped. This can't be undone.`, "Reset everything")) return;
  if (Account.signedIn) await Account.resetProgress();
  else { Profile.reset(); Account.writeLessons({}); }
  toast("Progress reset – fresh start!", { emoji: "🧹" });
  render();
};

document.getElementById("join")?.addEventListener("submit", async e => {
  e.preventDefault();
  const error = $("join-error");
  error.textContent = "";
  try {
    const res = await Api.call("POST", "/api/student/join", { code: new FormData(e.target).get("code") });
    if (!res.joined) { error.textContent = `You're already in ${res.class.name}.`; return; }
    location.reload();
  } catch (err) { error.textContent = err.message; }
});

document.getElementById("password")?.addEventListener("submit", async e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const error = $("password-error");
  error.textContent = "";
  try {
    await Api.call("POST", "/api/account/password", { current: f.get("current"), password: f.get("password") });
    e.target.reset();
    toast("Password changed", { emoji: "🔑" });
  } catch (err) { error.textContent = err.message; }
});

render();

// Which emails a signed-in student gets (PUT /api/account/email-prefs). Saved as soon as a box changes.
const prefs = $("email-prefs");
if (prefs) {
  prefs.addEventListener("change", async e => {
    const box = e.target;
    if (!(box instanceof HTMLInputElement)) return;
    $("email-prefs-error").textContent = "";
    box.disabled = true;
    try {
      await Api.call("PUT", "/api/account/email-prefs", { [box.name]: box.checked });
      toast(box.checked ? (box.name === "reminders" ? "Reminders on" : "News on") : (box.name === "reminders" ? "Reminders off" : "News off"), { icon: "check-circle" });
    } catch (err) {
      box.checked = !box.checked;
      $("email-prefs-error").textContent = err.message;
    } finally {
      box.disabled = false;
    }
  });
}
