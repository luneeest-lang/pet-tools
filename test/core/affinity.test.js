const test = require("node:test");
const assert = require("node:assert");
const { addCare, newAffinity, UNLOCKS } = require("../../src/core/affinity.js");

const MIN = 60 * 1000;

test("unlock table", () => {
  assert.deepStrictEqual(UNLOCKS, [{ at: 15, id: "stretch" }, { at: 40, id: "roll" }, { at: 80, id: "chase" }]);
});

test("first feed of the day earns 3 plus a 5 daily bonus, the second only 3", () => {
  let { aff } = addCare(newAffinity(), "feed", 0, "2026-11-26");
  assert.strictEqual(aff.points, 8);
  ({ aff } = addCare(aff, "feed", 10 * MIN, "2026-11-26"));
  assert.strictEqual(aff.points, 11);
  ({ aff } = addCare(aff, "feed", 20 * MIN, "2026-11-27"));
  assert.strictEqual(aff.points, 19);
});

test("patting earns at most 6 points per minute", () => {
  let aff = { ...newAffinity(), lastCareDay: "2026-11-26" };
  for (let i = 0; i < 4; i++) ({ aff } = addCare(aff, "pat", i * 1000, "2026-11-26"));
  assert.strictEqual(aff.points, 6);
  ({ aff } = addCare(aff, "pat", 61 * 1000, "2026-11-26"));
  assert.strictEqual(aff.points, 8);
});

test("crossing a threshold unlocks the move once", () => {
  const start = { ...newAffinity(), points: 14, lastCareDay: "2026-11-26" };
  const r = addCare(start, "feed", 0, "2026-11-26");
  assert.strictEqual(r.aff.points, 17);
  assert.deepStrictEqual(r.newlyUnlocked, ["stretch"]);
  assert.deepStrictEqual(r.aff.unlocked, ["stretch"]);
  assert.deepStrictEqual(addCare(r.aff, "feed", 1000, "2026-11-26").newlyUnlocked, []);
});

test("crossing two thresholds at once unlocks both", () => {
  const start = { ...newAffinity(), points: 37, unlocked: [], lastCareDay: "2026-11-25" };
  const r = addCare(start, "feed", 0, "2026-11-26");
  assert.strictEqual(r.aff.points, 45);
  assert.deepStrictEqual(r.newlyUnlocked, ["stretch", "roll"]);
});

test("no daily bonus when the date goes backwards", () => {
  const start = { ...newAffinity(), points: 5, lastCareDay: "2026-11-26" };
  const r = addCare(start, "feed", 0, "2026-11-25");
  assert.strictEqual(r.aff.points, 8);
  assert.strictEqual(r.aff.lastCareDay, "2026-11-26");
});

const { bondLevel, BOND_LEVELS } = require("../../src/core/affinity.js");

test("bond levels keep going after the last unlock", () => {
  assert.deepStrictEqual(BOND_LEVELS.map(l => l.at), [0, 15, 40, 80, 150, 300]);
  assert.deepStrictEqual([0, 14, 15, 79, 80, 149, 150, 299, 300, 5000].map(bondLevel), [0, 0, 1, 2, 3, 3, 4, 4, 5, 5]);
});

test("crossing a bond level is reported once", () => {
  const start = { ...newAffinity(), points: 148, unlocked: ["stretch", "roll", "chase"], lastCareDay: "2026-11-26" };
  const r = addCare(start, "feed", 0, "2026-11-26");
  assert.strictEqual(r.levelUp, "soul");
  assert.strictEqual(addCare(r.aff, "feed", 1000, "2026-11-26").levelUp, null);
});
