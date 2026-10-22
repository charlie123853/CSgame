const $ = id => document.getElementById(id);

let mode = "bubble", state, score = 0, mistakes = 0;
$("best").textContent = fmtNum(getBest("algorithms"));

function distinctList(n, max = 99) {
  return shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, n);
}

function good(points, msg) {
  score += points;
  Arcade.hit(Math.max(2, Math.round(points / 3)));
  Arcade.progress("algorithms", score);
  updateHud();
  if (msg) showFeedback($("feedback"), true, msg);
}

function bad(msg) {
  mistakes++;
  Arcade.miss();
  score = Math.max(0, score - 5);
  updateHud();
  showFeedback($("feedback"), false, msg);
}

function updateHud() {
  $("score").textContent = fmtNum(score);
  $("mistakes").textContent = mistakes;
  $("mistakes-stat").classList.toggle("hud__stat--danger", mistakes > 0);
  $("best").textContent = fmtNum(getBest("algorithms"));
}

function finish(msg) {
  state.done = true;
  score += 30;
  Arcade.progress("algorithms", score);
  Arcade.xp(20);
  Sfx.play("win");
  updateHud();
  showFeedback($("feedback"), true, `${msg} <b>+30 bonus</b>`);
  if (["bubble", "insertion", "merge"].includes(mode)) {
    Arcade.stat("sorted-" + mode);
    const st = Profile.get().stats;
    if (st["sorted-bubble"] && st["sorted-insertion"] && st["sorted-merge"]) Arcade.unlock("sort-sensei");
  }
  // The decision buttons and instructions go; a separate action row under the feedback offers the next list.
  $("controls").innerHTML = "";
  $("help").textContent = "";
  $("done-actions").classList.remove("hidden");
  $("again").focus({ preventScroll: true });
}

function cellsHtml(arr, cls = () => "", showIndex = false) {
  return arr.map((v, i) => `<div class="cell ${cls(i)}" data-i="${i}">${v}${showIndex ? `<small>[${i}]</small>` : ""}</div>`).join("");
}

function addLog(html) {
  $("log").insertAdjacentHTML("beforeend", `<div>${html}</div>`);
}

// ---------- Bubble sort ----------
const bubble = {
  tag: "Bubble sort",
  init() {
    state = { arr: distinctList(6), j: 0, end: 5, swaps: 0, pass: 1 };
    $("help").textContent = "Compare the two highlighted items. Should they be swapped so the list ends up in ascending order?";
    $("controls").innerHTML = `<button type="button" class="btn btn--secondary" id="swap">Swap</button><button type="button" class="btn btn--secondary" id="keep">No swap</button>`;
    $("swap").onclick = () => bubble.decide(true);
    $("keep").onclick = () => bubble.decide(false);
    addLog("Start:  " + state.arr.join(", "));
    bubble.render();
  },
  render() {
    const s = state;
    $("prompt").textContent = s.done ? "List sorted" : `Pass ${s.pass}: compare ${s.arr[s.j]} and ${s.arr[s.j + 1]}`;
    $("array").innerHTML = cellsHtml(s.arr, i => i > s.end || s.done ? "done" : (i === s.j || i === s.j + 1) ? "sel" : "");
  },
  decide(swap) {
    const s = state;
    if (s.done) return;
    const shouldSwap = s.arr[s.j] > s.arr[s.j + 1];
    if (swap !== shouldSwap) {
      bad(shouldSwap ? `${s.arr[s.j]} > ${s.arr[s.j + 1]}, so they are in the wrong order – they should be swapped.`
        : `${s.arr[s.j]} < ${s.arr[s.j + 1]}, so they are already in order – no swap needed.`);
      return;
    }
    hideFeedback($("feedback"));
    good(5);
    if (swap) {
      [s.arr[s.j], s.arr[s.j + 1]] = [s.arr[s.j + 1], s.arr[s.j]];
      s.swaps++;
    }
    s.j++;
    if (s.j >= s.end) {
      addLog(`After pass ${s.pass}: ${s.arr.join(", ")}  (${s.swaps} swap${s.swaps === 1 ? "" : "s"})`);
      if (s.swaps === 0 || s.end === 1) {
        s.done = true;
        bubble.render();
        finish(s.swaps === 0
          ? `Pass ${s.pass} made no swaps, so the list is sorted.`
          : "Only one item is left unsorted, so the list is sorted.");
        return;
      }
      s.end--; s.j = 0; s.swaps = 0; s.pass++;
    }
    bubble.render();
  },
};

// ---------- Insertion sort ----------
const insertion = {
  tag: "Insertion sort",
  init() {
    state = { arr: distinctList(7), i: 1 };
    $("help").textContent = "The green items are sorted. Click the sorted item that the highlighted item should be inserted in front of – or click the highlighted item itself if it is already in the right place.";
    $("controls").innerHTML = "";
    addLog("Start:  " + state.arr.join(", "));
    insertion.render();
  },
  render() {
    const s = state;
    $("prompt").textContent = s.done ? "List sorted" : `Where should ${s.arr[s.i]} go?`;
    $("array").innerHTML = cellsHtml(s.arr, i => s.done || i < s.i ? "done" : i === s.i ? "sel" : "out");
    if (s.done) return;
    $("array").querySelectorAll(".cell").forEach(c => {
      const k = Number(c.dataset.i);
      if (k <= s.i) c.onclick = () => insertion.choose(k);
    });
  },
  choose(k) {
    const s = state;
    const item = s.arr[s.i];
    let pos = 0;
    while (pos < s.i && s.arr[pos] < item) pos++;
    if (k !== pos) {
      bad(pos === s.i ? `${item} is bigger than everything in the sorted part, so it stays where it is.`
        : `${item} belongs in front of ${s.arr[pos]} (the first sorted item bigger than it).`);
      return;
    }
    hideFeedback($("feedback"));
    good(10);
    s.arr.splice(s.i, 1);
    s.arr.splice(pos, 0, item);
    addLog(`Insert ${item}: ${s.arr.join(", ")}`);
    s.i++;
    if (s.i >= s.arr.length) {
      s.done = true;
      insertion.render();
      finish("Every item has been inserted into the sorted part.");
      return;
    }
    insertion.render();
  },
};

// ---------- Merge sort ----------
const merge = {
  tag: "Merge sort",
  init() {
    const arr = distinctList(8);
    state = { lists: arr.map(v => [v]), merged: [], width: 1 };
    $("help").textContent = "The list has been split into single items. Now merge each pair of lists: click the front item that should come next in the merged list.";
    $("controls").innerHTML = "";
    $("extra").innerHTML = `<pre class="code">Split: [${arr.join(", ")}]
   →  [${arr.slice(0, 4).join(", ")}] [${arr.slice(4).join(", ")}]
   →  ${[0, 2, 4, 6].map(i => `[${arr.slice(i, i + 2).join(", ")}]`).join(" ")}
   →  ${arr.map(v => `[${v}]`).join(" ")}</pre>`;
    merge.startPair();
  },
  // Takes the next two lists from the current level and merges them, or moves up a level.
  startPair() {
    const s = state;
    if (s.lists.length === 0) {
      s.lists = s.merged; s.merged = [];
      addLog(`Level complete: ${s.lists.map(l => `[${l.join(", ")}]`).join(" ")}`);
      if (s.lists.length === 1) {
        s.done = true;
        merge.render();
        finish("The lists have been merged into one sorted list.");
        return;
      }
    }
    s.left = s.lists.shift();
    s.right = s.lists.shift();
    s.out = [];
    merge.render();
  },
  render() {
    const s = state;
    if (s.done) {
      $("prompt").textContent = "List sorted";
      $("array").innerHTML = cellsHtml(s.lists[0], () => "done");
      return;
    }
    $("prompt").textContent = s.left.length || s.right.length ? "Which item comes next in the merged list?" : "";
    const empty = '<div class="cell cell--empty" aria-label="Empty"></div>';
    const listHtml = (l, side) => `<div class="array">${l.map((v, i) =>
      `<div class="cell ${i === 0 ? "sel" : ""}" data-side="${side}" data-i="${i}">${v}</div>`).join("") || empty}</div>`;
    const waiting = [...s.merged.map(l => `[${l.join(", ")}]`), "<b>merging…</b>", ...s.lists.map(l => `[${l.join(", ")}]`)].join(" ");
    $("array").innerHTML = `<div class="merge">
      <div class="merge__queue log">${waiting}</div>
      <div class="merge__pair"><div><div class="merge__label">Left</div>${listHtml(s.left, "L")}</div><div><div class="merge__label">Right</div>${listHtml(s.right, "R")}</div></div>
      <div><div class="merge__label">Merged</div><div class="array">${s.out.map(v => `<div class="cell done">${v}</div>`).join("") || empty}</div></div>
    </div>`;
    $("array").querySelectorAll("[data-side]").forEach(c => c.onclick = () => merge.choose(c.dataset.side, Number(c.dataset.i)));
  },
  choose(side, i) {
    const s = state;
    const correctSide = s.right.length === 0 || (s.left.length && s.left[0] < s.right[0]) ? "L" : "R";
    if (i !== 0) { bad("You can only take an item from the front of a list."); return; }
    if (side !== correctSide) {
      bad(`Compare the front items: ${s.left[0]} and ${s.right[0]}. Take the smaller one.`);
      return;
    }
    hideFeedback($("feedback"));
    good(5);
    s.out.push((side === "L" ? s.left : s.right).shift());
    if (!s.left.length || !s.right.length) {
      s.out.push(...s.left.splice(0), ...s.right.splice(0));
      addLog(`Merged: [${s.out.join(", ")}]`);
      s.merged.push(s.out);
      merge.render();
      setTimeout(() => !s.done && state === s && merge.startPair(), 700);
      return;
    }
    merge.render();
  },
};

// ---------- Binary search ----------
const binary = {
  tag: "Binary search",
  init() {
    let v = randInt(1, 6);
    const arr = Array.from({ length: 15 }, () => (v += randInt(1, 7)));
    const missing = Array.from({ length: arr[14] - arr[0] }, (_, i) => arr[0] + i).filter(n => !arr.includes(n));
    const target = Math.random() < 0.75 || !missing.length ? pick(arr) : pick(missing);
    state = { arr, target, low: 0, high: 14, checks: 0 };
    $("help").innerHTML = "Click the item a binary search would check next. Use <code>mid = (low + high) DIV 2</code>.";
    $("controls").innerHTML = "";
    binary.render();
  },
  render() {
    const s = state;
    $("prompt").innerHTML = s.done ? "Search complete" : `Searching for <b>${s.target}</b> &nbsp; (low = ${s.low}, high = ${s.high})`;
    $("array").innerHTML = cellsHtml(s.arr, i => i === s.found ? "done" : i < s.low || i > s.high ? "out" : "", true);
    if (!s.done) $("array").querySelectorAll(".cell").forEach(c => {
      const i = Number(c.dataset.i);
      if (i >= s.low && i <= s.high) c.onclick = () => binary.choose(i);
    });
  },
  choose(i) {
    const s = state;
    const mid = Math.floor((s.low + s.high) / 2);
    if (i !== mid) { bad(`mid = (${s.low} + ${s.high}) DIV 2 = ${mid}. Check index ${mid}.`); return; }
    s.checks++;
    good(10);
    const v = s.arr[mid];
    let msg;
    if (v === s.target) {
      s.found = mid;
      addLog(`Check [${mid}] = ${v} → found!`);
      binary.end(`Found ${s.target} at index ${mid} after ${s.checks} comparison${s.checks > 1 ? "s" : ""}.`, mid + 1);
      return;
    } else if (v < s.target) {
      msg = `${v} < ${s.target}, so discard the left half: low = ${mid + 1}`;
      s.low = mid + 1;
    } else {
      msg = `${v} > ${s.target}, so discard the right half: high = ${mid - 1}`;
      s.high = mid - 1;
    }
    addLog(`Check [${mid}] = ${v} → ${msg}`);
    showFeedback($("feedback"), true, msg);
    if (s.low > s.high) {
      binary.end(`low (${s.low}) > high (${s.high}), so ${s.target} is not in the list. ${s.checks} comparisons.`, 15);
      return;
    }
    binary.render();
  },
  end(msg, linearChecks) {
    state.done = true;
    binary.render();
    addLog(`A linear search would have needed ${linearChecks} comparison${linearChecks > 1 ? "s" : ""}.`);
    finish(msg);
  },
};

// ---------- Linear search ----------
const linear = {
  tag: "Linear search",
  init() {
    const arr = distinctList(10);
    const present = Math.random() < 0.75;
    const target = present ? pick(arr) : pick(distinctList(99).filter(v => !arr.includes(v)));
    state = { arr, target, i: 0 };
    $("help").innerHTML = "This list is <b>unsorted</b>, so binary search can't be used. Click each item in the order a linear search checks them – or click <b>Not found</b> when the list has been fully searched.";
    $("controls").innerHTML = `<button class="btn btn--secondary" id="notfound">Not found</button>`;
    $("notfound").onclick = () => linear.choose(-1);
    linear.render();
  },
  render() {
    const s = state;
    $("prompt").innerHTML = s.done ? "Search complete" : `Searching for <b>${s.target}</b>`;
    $("array").innerHTML = cellsHtml(s.arr, i => i === s.found ? "done" : i < s.i ? "out" : "", true);
    if (!s.done) $("array").querySelectorAll(".cell").forEach(c => c.onclick = () => linear.choose(Number(c.dataset.i)));
  },
  choose(i) {
    const s = state;
    if (s.i >= s.arr.length) {
      if (i === -1) { finish(`${s.target} is not in the list – all ${s.arr.length} items were checked.`); linear.render(); }
      else bad("Every item has been checked. Click 'Not found'.");
      return;
    }
    if (i !== s.i) { bad(i === -1 ? "You haven't checked every item yet." : `A linear search checks items in order – next is index ${s.i}.`); return; }
    hideFeedback($("feedback"));
    good(3);
    if (s.arr[i] === s.target) {
      s.found = i;
      addLog(`[${i}] = ${s.arr[i]} → found after ${i + 1} comparison${i ? "s" : ""}`);
      finish(`Found ${s.target} at index ${i}.`);
      linear.render();
      return;
    }
    addLog(`[${i}] = ${s.arr[i]} ≠ ${s.target}`);
    s.i++;
    linear.render();
  },
};

const MODES = { bubble, insertion, merge, binary, linear };

function start() {
  $("log").innerHTML = "";
  $("extra").innerHTML = "";
  hideFeedback($("feedback"));
  $("done-actions").classList.add("hidden");
  $("tag").textContent = MODES[mode].tag;
  MODES[mode].init();
}

// The modes are two toggle groups (Sort and Search); exactly one button across both is pressed.
$("modes").onclick = e => {
  const btn = e.target.closest("[data-mode]");
  if (!btn) return;
  mode = btn.dataset.mode;
  $("modes").querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
  start();
};
$("restart").onclick = start;
$("again").onclick = start;
start();
