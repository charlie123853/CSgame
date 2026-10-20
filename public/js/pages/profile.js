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
      <div class="badge-tile__icon" aria-hidden="true">${b.icon}</div><div class="badge-tile__name">${b.name}</div><div class="badge-tile__desc">${b.desc}</div>
      ${at ? '<span class="badge badge--success">✓ Unlocked</span>' : '<span class="badge">🔒 Locked</span>'}</div>`;
  }).join("");
  $("bests").innerHTML = GAMES.map(g => {
    const r = p.games[g.id];
    return `<tr><td><a href="${g.href}">${g.icon} <b>${g.name}</b></a></td><td><span class="spec-tag">${g.spec}</span></td><td>${r?.best ? fmtNum(r.best) : "<span class='muted'>–</span>"}</td><td>${r?.plays ? r.plays + "×" : "<span class='muted'>Not yet</span>"}</td></tr>`;
  }).join("");
  Arcade._refreshIdentity();
}

$("avatars").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  Profile.get().avatar = b.textContent;
  Profile.save();
  Sfx.play("click");
  scheduleSync();
  render();
};
$("name").addEventListener("change", e => {
  const name = e.target.value.trim().slice(0, 24);
  if (!name) { e.target.value = Profile.get().name; return; }
  Profile.get().name = name;
  Profile.save();
  Arcade._refreshIdentity();
  toast("Name saved");
});
$("reset").onclick = async () => {
  if (!await confirmDialog("Reset all progress?", "Your XP, level, badges, streak and high scores in this browser will be wiped. This can't be undone.", "Reset everything")) return;
  Profile.reset();
  try { localStorage.removeItem("csgame-lessons"); } catch {}
  scheduleSync();
  toast("Progress reset – fresh start!", { emoji: "🧹" });
  render();
};
Api.me().then(me => {
  if (me.role === "student") $("class-note").innerHTML = `Your XP, badges and scores are saved in this browser. Because you're in <b>${escapeHtml(me.class?.name || "a class")}</b>, your XP and avatar also appear on your class leaderboard.`;
});
render();
