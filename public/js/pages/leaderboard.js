// Leaderboard: the class board is rendered by the server; personal bests live in this browser.
const list = document.getElementById("bests-list");
if (list) {
  const played = GAMES.map(g => ({ g, best: getBest(g.id) })).filter(x => x.best).sort((a, b) => b.best - a.best).slice(0, 6);
  list.innerHTML = played.map(({ g, best }) => `<a class="row bests__row" href="${g.href}">
    <span class="icon-tile icon-tile--sm" data-topic="${g.topic || ""}" aria-hidden="true">${icon(g.svg, 16)}</span>
    <span class="row__main"><span class="row__title">${escapeHtml(g.name)}</span><span class="row__meta">${escapeHtml(g.spec === "All" ? "All topics" : "Spec " + g.spec)}</span></span>
    <span class="row__aside bests__score">${fmtNum(best)}</span></a>`).join("");
  document.getElementById("bests-empty").classList.toggle("hidden", played.length > 0);
}
document.querySelectorAll("[data-autosubmit]").forEach(el => el.addEventListener("change", () => el.form.submit()));
