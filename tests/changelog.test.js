// What's new: the changelog is well formed, newest first, and only links to real pages.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { CHANGELOG } = require("../public/js/changelog.js");
const { ICONS } = require("../public/js/catalog.js");

test("every update has a unique id, a real date and at least one item, newest first", () => {
  assert.ok(CHANGELOG.length >= 1);
  const ids = CHANGELOG.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length, "ids are unique");
  assert.deepEqual(ids, [...ids].sort().reverse(), "newest first, so CHANGELOG[0] is the latest update");
  for (const e of CHANGELOG) {
    assert.match(e.id, /^\d{4}-\d{2}-\d{2}(-\d+)?$/, `${e.id}: the date, then -2, -3 for more on one day`);
    assert.ok(e.id.startsWith(e.date), `${e.id} starts with its date`);
    assert.ok(!Number.isNaN(Date.parse(e.date)), `${e.id} has a real date`);
    assert.ok(e.title && e.items.length, `${e.id} has a title and items`);
    for (const it of e.items) {
      assert.ok(ICONS[it.icon], `${e.id} "${it.title}": icon ${it.icon} exists`);
      assert.ok(it.title && it.text, `${e.id}: every item has a title and text`);
      if (it.href) assert.match(it.href, /^\/[\w\-/#?=]*$/, `${e.id} "${it.title}" links to a page on the site`);
      if (it.for) assert.ok(["students", "teachers"].includes(it.for), `${e.id} "${it.title}": for is students or teachers`);
      assert.doesNotMatch(it.text, /<(?!\/?b>)/, `${e.id} "${it.title}": only <b> in the text`);
    }
  }
});
