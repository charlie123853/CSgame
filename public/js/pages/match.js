const $ = id => document.getElementById(id);
const PAIRS = 6;

$("topic").innerHTML = `<option value="all">All topics</option>
  <option value="1">Paper 1 – Computer systems</option>
  <option value="2">Paper 2 – Algorithms and programming</option>` +
  Object.entries(TOPICS).map(([c, n]) => `<option value="${c}">${c} ${n}</option>`).join("");

let selected = null, matched, mistakes, seconds, timerId, total = 0, round = 0, pairCount;
$("best").textContent = fmtNum(getBest("match"));

function pool() {
  const t = $("topic").value;
  const codes = Object.keys(GLOSSARY).filter(c => t === "all" || c === t || c.startsWith(t + "."));
  return codes.flatMap(c => GLOSSARY[c].map(([term, def]) => ({ term, def, code: c })));
}

function start() {
  const items = shuffle(pool()).slice(0, PAIRS);
  pairCount = items.length;
  round++; matched = 0; mistakes = 0; seconds = 0; selected = null;
  $("round").textContent = round;
  $("mistakes").textContent = 0;
  $("time").textContent = 0;
  hideFeedback($("feedback"));
  clearInterval(timerId);
  timerId = setInterval(() => $("time").textContent = ++seconds, 1000);
  $("terms").innerHTML = shuffle(items).map(it =>
    `<button data-key="${escapeHtml(it.term)}" data-kind="term"><span style="flex:1">${escapeHtml(it.term)}</span><span class="spec-tag">${it.code}</span></button>`).join("");
  $("defs").innerHTML = shuffle(items).map(it =>
    `<button data-key="${escapeHtml(it.term)}" data-kind="def">${escapeHtml(it.def)}</button>`).join("");
  document.querySelectorAll(".match-cols button").forEach(b => b.onclick = () => click(b));
}

function click(b) {
  if (b.classList.contains("matched")) return;
  if (!selected || selected.dataset.kind === b.dataset.kind) {
    if (selected) selected.classList.remove("sel");
    selected = b;
    b.classList.add("sel");
    Sfx.play("click");
    return;
  }
  if (selected.dataset.key === b.dataset.key) {
    [selected, b].forEach(x => { x.classList.remove("sel"); x.classList.add("matched"); });
    Arcade.hit(3, b);
    selected = null;
    if (++matched === pairCount) win();
  } else {
    mistakes++;
    $("mistakes").textContent = mistakes;
    const pair = [selected, b];
    pair.forEach(x => { x.classList.remove("sel"); x.classList.add("shake"); });
    setTimeout(() => pair.forEach(x => x.classList.remove("shake")), 400);
    Arcade.combo = 0;
    Sfx.play("wrong");
    Arcade._showCombo();
    selected = null;
  }
}

function win() {
  clearInterval(timerId);
  const points = Math.max(10, 300 - seconds * 4 - mistakes * 25);
  total += points;
  $("total").textContent = fmtNum(total);
  if (seconds < 20 && mistakes === 0 && pairCount === PAIRS) Arcade.unlock("speed-demon");
  const { record } = Arcade.finish("match", total, { xp: 15 });
  if (!record) Sfx.play("win");
  $("best").textContent = fmtNum(getBest("match"));
  showFeedback($("feedback"), true, `🎉 Round cleared in <b>${seconds}s</b> with ${mistakes} mistake${mistakes === 1 ? "" : "s"}: <b>+${points}</b> points.` +
    ` <button class="btn btn--primary btn--sm" id="next-round" style="margin-left:10px">Next round →</button>`);
  $("next-round").onclick = start;
  $("next-round").focus();
}

$("start").onclick = start;
$("topic").onchange = () => { total = 0; round = 0; $("total").textContent = 0; start(); };
start();
