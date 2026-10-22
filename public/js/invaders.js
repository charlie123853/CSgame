const $ = id => document.getElementById(id);

const W = 960, H = 540, GROUND = 470, PX = 4;
const INVADER = [
  ["..X.....X..", "...X...X...", "..XXXXXXX..", ".XX.XXX.XX.", "XXXXXXXXXXX", "X.XXXXXXX.X", "X.X.....X.X", "...XX.XX..."],
  ["..X.....X..", "X..X...X..X", "X.XXXXXXX.X", "XXX.XXX.XXX", "XXXXXXXXXXX", ".XXXXXXXXX.", "..X.....X..", ".X.......X."],
];
const CANNON = ["......X......", ".....XXX.....", ".....XXX.....", ".XXXXXXXXXXX.", "XXXXXXXXXXXXX", "XXXXXXXXXXXXX", "XXXXXXXXXXXXX", "XXXXXXXXXXXXX"];
const SPRITE_W = INVADER[0][0].length * PX, SPRITE_H = INVADER[0].length * PX;

const canvas = $("canvas");
const ctx = canvas.getContext("2d");
// The stage is always a dark "screen" (games.css), so its colours are read from the stage itself,
// which keeps the dark tokens in the light theme too.
let colours = {}, fonts = {};
function readColours() {
  const style = getComputedStyle($("stage"));
  const v = name => style.getPropertyValue(name).trim();
  colours = {
    bg: v("--bg-inset"), label: v("--label"), dim: v("--label-4"), accent: v("--accent"),
    success: v("--success"), warning: v("--warning"), danger: v("--danger"), bright: v("--accent-bright"),
  };
  fonts = { text: v("--font") || "system-ui, sans-serif", mono: v("--font-mono") || "ui-monospace, monospace" };
}
readColours();
// Redraw the idle (or paused) scene when the theme or the window changes; a running game redraws itself.
document.addEventListener("themechange", () => { readColours(); if (!running || paused) draw(); });
addEventListener("resize", () => { if (!running || paused) draw(); });
// The canvas is scaled to fit the page. On a phone it shows at about a third of its size, so text is
// drawn bigger to stay readable on screen: at least `min` CSS pixels tall.
const screenScale = () => W / (canvas.clientWidth || W);
const readable = (size, min) => Math.round(Math.max(size, min * screenScale()));

let state = null, bits = 0, difficulty = "rookie", last = 0, running = false, paused = false;
const stars = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 1.6 + 0.4, v: Math.random() * 12 + 4 }));
$("best").textContent = fmtNum(getBest("invaders"));

// ---------- Bits panel ----------
$("bits").innerHTML = [128, 64, 32, 16, 8, 4, 2, 1].map((pv, i) =>
  `<button class="bit" type="button" data-pv="${pv}" aria-pressed="false" aria-label="Bit worth ${pv}, key ${i + 1}"><div class="pv">${pv}</div><div class="v">0</div></button>`).join("");
$("bits").onclick = e => {
  const b = e.target.closest(".bit");
  if (b) toggleBit(Number(b.dataset.pv));
};
function toggleBit(pv) { bits ^= pv; Sfx.play("click"); renderBits(); }
function renderBits() {
  $("bits").querySelectorAll(".bit").forEach(b => {
    const on = (bits & Number(b.dataset.pv)) !== 0;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
    b.querySelector(".v").textContent = on ? "1" : "0";
  });
  $("readout").textContent = difficulty === "rookie" ? bits : "?";
}

$("clear").onclick = () => { bits = 0; renderBits(); };
$("fire").onclick = fire;
renderBits();

$("difficulty").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (running) return;
  difficulty = b.dataset.diff;
  [...$("difficulty").children].forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  renderBits();
};

document.addEventListener("keydown", e => {
  if (e.target.matches("input, textarea, select")) return;
  if (e.key >= "1" && e.key <= "8") { toggleBit(128 >> (Number(e.key) - 1)); e.preventDefault(); }
  else if (e.key === " " || e.key === "Enter") {
    if (running && !paused) { fire(); e.preventDefault(); }
  } else if (e.key === "Backspace" || e.key === "0" || e.key === "Escape") { bits = 0; renderBits(); e.preventDefault(); }
  else if (e.key === "p" || e.key === "P") togglePause();
});

// ---------- Game ----------
$("start").onclick = startGame;
$("pause").onclick = togglePause;
document.addEventListener("visibilitychange", () => { if (document.hidden && running && !paused) togglePause(); });

function startGame() {
  state = { score: 0, wave: 0, lives: 3, invaders: [], particles: [], lasers: [], texts: [], dir: 1, speed: 0, cannonX: W / 2, targetX: W / 2, frame: 0, frameTimer: 0, betweenWaves: 0 };
  bits = 0;
  renderBits();
  $("overlay").classList.add("hidden");
  $("ov-results").classList.add("hidden");
  setPlaying(true);
  running = true; paused = false;
  renderPause();
  Arcade.combo = 0;
  nextWave();
  updateHud();
  last = performance.now();
  requestAnimationFrame(loop);
}

function nextWave() {
  const s = state;
  s.wave++;
  const count = Math.min(4 + s.wave, 12);
  const maxVal = s.wave === 1 ? 31 : s.wave === 2 ? 63 : 255;
  const hexChance = s.wave < 3 ? 0 : s.wave < 5 ? 0.3 : 0.5;
  const values = shuffle(Array.from({ length: maxVal }, (_, i) => i + 1)).slice(0, count);
  const perRow = Math.min(6, count);
  const gapX = 140, gapY = 78;
  const rows = Math.ceil(count / perRow);
  s.invaders = values.map((v, i) => {
    const row = Math.floor(i / perRow), col = i % perRow;
    const inRow = Math.min(perRow, count - row * perRow);
    const startX = (W - (inRow - 1) * gapX) / 2;
    return { x: startX + col * gapX, y: 50 + row * gapY, value: v, hex: Math.random() < hexChance, row, alive: true };
  });
  s.speed = 26 + s.wave * 7;
  s.dir = 1;
  s.betweenWaves = 1.6;
  s.texts.push({ text: `WAVE ${s.wave}${s.wave === 3 ? " · HEX INCOMING!" : ""}`, x: W / 2, y: H / 2 - 20, life: 1.6, size: 38, colour: colours.bright });
  updateHud();
  if (rows) Sfx.play("combo");
}

function fire() {
  if (!running || paused || state.betweenWaves > 0) return;
  const s = state;
  const target = s.invaders.filter(inv => inv.alive && inv.value === bits).sort((a, b) => b.y - a.y)[0];
  Sfx.play("shoot");
  if (!target) {
    s.score = Math.max(0, s.score - 20);
    s.lasers.push({ x1: s.cannonX, y1: GROUND - 10, x2: s.cannonX, y2: 0, life: 0.12, miss: true });
    s.texts.push({ text: bits === 0 ? "Set some bits first!" : `No invader is ${bits}`, x: s.cannonX, y: GROUND - 60, life: 1, size: 18, colour: colours.danger });
    Arcade.combo = 0;
    Arcade._showCombo();
    updateHud();
    return;
  }
  s.targetX = target.x;
  s.cannonX = target.x;
  target.alive = false;
  s.lasers.push({ x1: target.x, y1: GROUND - 10, x2: target.x, y2: target.y + SPRITE_H / 2, life: 0.15 });
  explode(target.x, target.y + SPRITE_H / 2, target.hex ? colours.warning : rowColour(target.row));
  const heightBonus = Math.round((GROUND - target.y) / 4);
  const points = (100 + heightBonus + (target.hex ? 50 : 0)) * (difficulty === "pro" ? 2 : 1);
  s.score += points;
  s.texts.push({ text: `+${points}`, x: target.x, y: target.y, life: 0.9, size: 20, colour: colours.success });
  Sfx.play("boom");
  Arcade.hit(target.hex ? 6 : 4);
  bits = 0;
  renderBits();
  if (s.invaders.every(inv => !inv.alive)) {
    const bonus = s.wave * 100;
    s.score += bonus;
    s.texts.push({ text: `WAVE CLEARED +${bonus}`, x: W / 2, y: H / 2 + 30, life: 1.4, size: 24, colour: colours.success });
    if (s.wave >= 4) Arcade.unlock("invader-ace");
    setTimeout(() => running && nextWave(), 900);
  }
  updateHud();
}

function explode(x, y, colour) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 220;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.6 + Math.random() * 0.5, colour });
  }
}

function loseLife(inv) {
  const s = state;
  inv.alive = false;
  s.lives--;
  explode(inv.x, GROUND - 10, colours.danger);
  Sfx.play("hurt");
  Arcade.miss($("stage"));
  s.texts.push({ text: `${inv.hex ? hex(inv.value) + "₁₆" : inv.value} = ${inv.value.toString(2).padStart(8, "0")}`, x: inv.x, y: GROUND - 70, life: 2, size: 20, colour: colours.warning });
  updateHud();
  if (s.lives <= 0) return gameOver();
  if (s.invaders.every(i => !i.alive)) setTimeout(() => running && nextWave(), 900);
}

const hex = n => n.toString(16).toUpperCase();
const rowColour = row => [colours.accent, colours.success, colours.bright][row % 3];

function gameOver() {
  running = false;
  setPlaying(false);
  const s = state;
  if (s.wave >= 5) Arcade.unlock("invader-ace");
  const { record } = Arcade.finish("invaders", s.score, { xp: s.wave * 10 });
  if (!record) Sfx.play("lose");
  $("best").textContent = fmtNum(getBest("invaders"));
  $("ov-intro").classList.add("hidden");
  $("overlay").classList.remove("hidden");
  renderResults($("ov-results"), {
    title: "Game over",
    summary: `You reached <b>wave ${s.wave}</b> and scored <b>${fmtNum(s.score)}</b>.`,
    stats: [["Score", fmtNum(s.score), record ? "New best" : ""], ["Wave", String(s.wave)], ["Best", fmtNum(getBest("invaders"))]],
    actions: [{ label: "Play again", primary: true, icon: "reset", onClick: startGame }, { label: "All games", href: "/#games" }],
  });
}

// While a game runs: Pause shows, and the difficulty can't change.
function setPlaying(on) {
  $("pause").classList.toggle("hidden", !on);
  $("difficulty").querySelectorAll("button").forEach(b => { b.disabled = on; });
}
function renderPause() {
  $("pause").innerHTML = paused ? `${icon("play", 16)}<span>Resume</span>` : `${icon("pause", 16)}<span>Pause</span>`;
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  renderPause();
  if (!paused) { last = performance.now(); requestAnimationFrame(loop); }
  else draw();
}

function updateHud() {
  $("score").textContent = fmtNum(state.score);
  $("wave").textContent = state.wave;
  const hearts = $("lives").querySelectorAll("svg");
  hearts.forEach((h, i) => h.classList.toggle("is-lost", i >= state.lives));
  $("lives").setAttribute("aria-label", `${Math.max(0, state.lives)} ${state.lives === 1 ? "life" : "lives"}`);
}

function loop(t) {
  if (!running || paused) return;
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

function update(dt) {
  const s = state;
  for (const st of stars) { st.y += st.v * dt; if (st.y > H) { st.y = 0; st.x = Math.random() * W; } }
  s.frameTimer += dt;
  if (s.frameTimer > 0.45) { s.frameTimer = 0; s.frame ^= 1; }
  s.cannonX += (s.targetX - s.cannonX) * Math.min(1, dt * 10);

  if (s.betweenWaves > 0) s.betweenWaves -= dt;
  else {
    const alive = s.invaders.filter(i => i.alive);
    let minX = Infinity, maxX = -Infinity;
    for (const inv of alive) { minX = Math.min(minX, inv.x); maxX = Math.max(maxX, inv.x); }
    const step = s.speed * dt * s.dir;
    if ((s.dir > 0 && maxX + step > W - SPRITE_W) || (s.dir < 0 && minX + step < SPRITE_W)) {
      s.dir *= -1;
      for (const inv of alive) inv.y += 18;
    } else {
      for (const inv of alive) inv.x += step;
    }
    for (const inv of alive) if (running && inv.alive && inv.y + SPRITE_H >= GROUND - 30) loseLife(inv);
  }
  for (const p of s.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.life -= dt; }
  s.particles = s.particles.filter(p => p.life > 0);
  for (const l of s.lasers) l.life -= dt;
  s.lasers = s.lasers.filter(l => l.life > 0);
  for (const tx of s.texts) { tx.life -= dt; tx.y -= 20 * dt; }
  s.texts = s.texts.filter(tx => tx.life > 0);
}

function sprite(rows, x, y, colour) {
  ctx.fillStyle = colour;
  for (let r = 0; r < rows.length; r++)
    for (let c = 0; c < rows[r].length; c++)
      if (rows[r][c] === "X") ctx.fillRect(x + c * PX, y + r * PX, PX, PX);
}

function draw() {
  const s = state;
  ctx.fillStyle = colours.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = colours.dim;
  for (const st of stars) ctx.fillRect(st.x, st.y, st.s, st.s);

  ctx.strokeStyle = colours.dim;
  ctx.setLineDash([6, 8]);
  ctx.beginPath(); ctx.moveTo(0, GROUND - 30); ctx.lineTo(W, GROUND - 30); ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = "center";
  const labelSize = readable(17, 13), subSize = readable(11, 9);
  for (const inv of s.invaders) {
    if (!inv.alive) continue;
    const colour = inv.hex ? colours.warning : rowColour(inv.row);
    sprite(INVADER[s.frame], inv.x - SPRITE_W / 2, inv.y, colour);
    ctx.font = `700 ${labelSize}px ${fonts.mono}`;
    ctx.fillStyle = colours.label;
    const label = inv.hex ? hex(inv.value) : String(inv.value);
    const baseline = inv.y + SPRITE_H + 4 + Math.round(labelSize * 0.9);
    const labelWidth = ctx.measureText(label).width;
    ctx.fillText(label, inv.x - (inv.hex ? subSize * 0.6 : 0), baseline);
    if (inv.hex) {
      ctx.font = `700 ${subSize}px ${fonts.mono}`;
      ctx.fillStyle = colours.warning;
      ctx.textAlign = "left";
      ctx.fillText("16", inv.x - subSize * 0.6 + labelWidth / 2 + 2, baseline + subSize * 0.35);
      ctx.textAlign = "center";
    }
  }

  for (const l of s.lasers) {
    ctx.strokeStyle = l.miss ? colours.danger : colours.bright;
    ctx.lineWidth = 4;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke();
    ctx.shadowBlur = 0;
  }
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
    ctx.fillStyle = p.colour;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;

  sprite(CANNON, s.cannonX - (CANNON[0].length * PX) / 2, GROUND - 4, colours.success);

  for (const tx of s.texts) {
    ctx.globalAlpha = Math.min(1, tx.life * 2);
    ctx.font = `800 ${readable(tx.size, 12)}px ${fonts.text}`;
    ctx.fillStyle = tx.colour;
    ctx.fillText(tx.text, tx.x, tx.y);
  }
  ctx.globalAlpha = 1;

  if (paused) {
    ctx.fillStyle = colours.label;
    ctx.font = `700 ${readable(40, 18)}px ${fonts.text}`;
    ctx.fillText("Paused", W / 2, H / 2);
  }
}

// Draw an idle scene behind the start overlay.
state = { score: 0, wave: 0, lives: 3, invaders: [0, 1, 2, 3, 4].map(i => ({ x: 200 + i * 140, y: 120, value: [5, 12, 200, 77, 31][i], hex: i === 2, row: i % 3, alive: true })), particles: [], lasers: [], texts: [], cannonX: W / 2, targetX: W / 2, frame: 0 };
draw();
// Redraw once the page fonts have loaded, so the idle scene's numbers use them.
document.fonts?.ready.then(() => { if (!running) { readColours(); draw(); } });
