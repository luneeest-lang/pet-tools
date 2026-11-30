const test = require("node:test");
const assert = require("node:assert");
const { catalog, CATALOG_KEYS } = require("../../src/main/adoptCatalog.js");
const { defaultSave, adoptInto } = require("../../src/core/save.js");
const { PRESETS } = require("../../src/sprites/presets.js");

test("the catalog lists every friend with a filled picture strip", () => {
  const items = catalog(defaultSave(0, "ko"), "ko");
  assert.strictEqual(items.length, PRESETS.length);
  for (const it of items) {
    assert.ok(it.name && it.breed, it.id);
    assert.strictEqual(it.strip.width, it.strip.w * CATALOG_KEYS.length);
    assert.strictEqual(it.strip.buf.length, it.strip.width * it.strip.height * 4);
    let painted = 0;
    for (let i = 3; i < it.strip.buf.length; i += 4) if (it.strip.buf[i]) painted++;
    assert.ok(painted > 200, `${it.id} painted ${painted}`);
  }
});

test("the catalog marks the friend you live with and the ones adopted before, with their names", () => {
  const s = defaultSave(0, "ko");
  adoptInto(s, "corgi", "콩콩", 1, "ko");
  const items = catalog(s, "ko");
  const by = id => items.find(i => i.id === id);
  assert.deepStrictEqual([by("shiba").owned, by("shiba").active], [true, false]);
  assert.deepStrictEqual([by("corgi").owned, by("corgi").active, by("corgi").name], [true, true, "콩콩"]);
  assert.deepStrictEqual([by("cheese").owned, by("cheese").active], [false, false]);
});
