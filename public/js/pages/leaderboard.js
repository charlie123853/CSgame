// Leaderboard: the class board is rendered by the server; personal bests live in this browser.
document.querySelectorAll("[data-best]").forEach(el => {
  const best = getBest(el.dataset.best);
  if (best) el.innerHTML = `🏆 Personal best: <b>${fmtNum(best)}</b>`;
});
document.getElementById("class-pick")?.addEventListener("change", e => e.target.form.submit());
