// The week a day is in, as an ISO week: "2026-W47". Weeks start on Monday. day is "YYYY-MM-DD".
// The weekly goal and the class league ("This week" on /leaderboard) both count XP by it.
function weekKey(day) {
  const [y, m, d] = String(day).split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));   // the Thursday of the same week
  const year = t.getUTCFullYear();
  const week = Math.ceil(((t - Date.UTC(year, 0, 1)) / 864e5 + 1) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

// Merges two copies of a player's progress (say, this browser's and their account's) without
// losing anything: the higher XP, every badge, the best scores. Shared by the browser and server.
// For settings that can't be merged (name, avatar, sound) the second copy wins.
function mergeProfiles(a, b) {
  if (!a || typeof a !== "object") return b || null;
  if (!b || typeof b !== "object") return a;
  const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const out = { ...a, ...b, v: 1 };
  out.xp = Math.max(num(a.xp), num(b.xp));
  out.bestCombo = Math.max(num(a.bestCombo), num(b.bestCombo));
  out.created = Math.min(num(a.created) || Infinity, num(b.created) || Infinity);
  if (!Number.isFinite(out.created)) out.created = Date.now();

  out.badges = { ...(a.badges || {}) };
  for (const [id, at] of Object.entries(b.badges || {})) out.badges[id] = out.badges[id] ? Math.min(out.badges[id], at) : at;

  out.games = {};
  for (const id of new Set([...Object.keys(a.games || {}), ...Object.keys(b.games || {})])) {
    const x = (a.games || {})[id] || {}, y = (b.games || {})[id] || {};
    out.games[id] = { best: Math.max(num(x.best), num(y.best)), plays: Math.max(num(x.plays), num(y.plays)) };
  }

  out.stats = { ...(a.stats || {}) };
  for (const [k, v] of Object.entries(b.stats || {})) out.stats[k] = Math.max(num(out.stats[k]), num(v));

  // Exam practice: the best mark on each question.
  out.exam = { ...(a.exam || {}) };
  for (const [k, v] of Object.entries(b.exam || {})) out.exam[k] = Math.max(num(out.exam[k]), num(v));

  const sa = a.streak || { count: 0, last: "" }, sb = b.streak || { count: 0, last: "" };
  out.streak = sa.last === sb.last ? { last: sa.last, count: Math.max(num(sa.count), num(sb.count)) } : (sa.last > sb.last ? sa : sb);

  const da = a.daily || { date: "", done: false }, db = b.daily || { date: "", done: false };
  out.daily = da.date === db.date ? { date: da.date, done: Boolean(da.done || db.done) } : (da.date > db.date ? da : db);

  // Today's quests: the later day wins; on the same day, progress is never lost.
  const qa = a.quests || { date: "" }, qb = b.quests || { date: "" };
  if (qa.date === qb.date) {
    const progress = { ...(qa.progress || {}) };
    for (const [k, v] of Object.entries(qb.progress || {})) progress[k] = Math.max(num(progress[k]), num(v));
    const union = key => [...new Set([...(qa[key] || []), ...(qb[key] || [])])];
    out.quests = { date: qa.date, progress, done: union("done"), played: union("played"), bonus: Boolean(qa.bonus || qb.bonus) };
  } else out.quests = qa.date > qb.date ? qa : qb;

  // Flashcards (flashcards-core.js): for each card, its latest review wins.
  if (a.cards || b.cards) {
    out.cards = {};
    for (const src of [a.cards, b.cards]) {
      if (!src || typeof src !== "object") continue;
      for (const [id, c] of Object.entries(src)) {
        if (!Array.isArray(c) || !Number.isInteger(c[0]) || typeof c[1] !== "string") continue;
        const have = out.cards[id], at = num(c[2]), haveAt = have ? num(have[2]) : -1;
        if (!have || at > haveAt || (at === haveAt && c[0] > have[0])) out.cards[id] = c;
      }
    }
  }

  // This week's XP (the weekly goal and the class league): the later week wins; in the same week,
  // the higher XP, every day played, and the goal stays met once it's met.
  const wa = a.week || {}, wb = b.week || {};
  if (wa.id || wb.id) {
    if (wa.id === wb.id) {
      out.week = { id: wa.id, xp: Math.max(num(wa.xp), num(wb.xp)), done: Boolean(wa.done || wb.done),
        days: [...new Set([...(wa.days || []), ...(wb.days || [])])].sort() };
    } else out.week = String(wa.id || "") > String(wb.id || "") ? wa : wb;
  }
  return out;
}

// Starter-lesson progress: { slug: { sectionId: { passed, code, choice } } }. A pass is never undone.
function mergeLessons(a, b) {
  if (!a || typeof a !== "object") return b || null;
  if (!b || typeof b !== "object") return a;
  const out = {};
  for (const slug of new Set([...Object.keys(a), ...Object.keys(b)])) {
    out[slug] = { ...(a[slug] || {}) };
    for (const [id, y] of Object.entries(b[slug] || {})) {
      const x = out[slug][id];
      out[slug][id] = x && x.passed && !y.passed ? x : { ...x, ...y, passed: Boolean((x && x.passed) || y.passed) };
    }
  }
  return out;
}

if (typeof module !== "undefined") module.exports = { mergeProfiles, mergeLessons, weekKey };
