const test = require("node:test");
const assert = require("node:assert");
const { createTutorial } = require("../../src/core/tutorial.js");

function run() {
  const said = []; let finished = false; let now = 0;
  const tut = createTutorial({ say: k => said.push(k), done: () => { finished = true; } });
  const wait = s => { for (let i = 0; i < s * 2; i++) { now += 500; tut.tick(now); } };
  return { tut, said, wait, ev: k => tut.event(k, now), at: () => now, isDone: () => finished };
}

test("the tips follow what you do: pat, move, feed, then a last tip", () => {
  const { tut, said, wait, ev, isDone } = run();
  tut.start(0);
  wait(6);
  assert.deepStrictEqual(said, ["tip.pat"]);
  ev("feed"); wait(3);
  assert.deepStrictEqual(said, ["tip.pat"]); // 쓰다듬기 전에는 넘어가지 않는다
  ev("pat"); wait(3);
  assert.deepStrictEqual(said, ["tip.pat", "tip.drag"]);
  ev("drop"); wait(3);
  ev("feed"); wait(3);
  assert.deepStrictEqual(said, ["tip.pat", "tip.drag", "tip.tray", "tip.window"]);
  assert.ok(isDone());
});

test("a tip is repeated if ignored, and optional steps give up on their own", () => {
  const { tut, said, wait, ev, isDone } = run();
  tut.start(0);
  wait(40);
  assert.deepStrictEqual(said, ["tip.pat", "tip.pat"]);
  ev("pat"); wait(3 + 31 + 3 + 46 + 3);
  assert.deepStrictEqual(said.slice(2), ["tip.drag", "tip.tray", "tip.window"]);
  assert.ok(isDone());
});

test("events before start do nothing", () => {
  const { tut, said, wait, ev } = run();
  ev("pat"); wait(10);
  assert.deepStrictEqual(said, []);
  assert.strictEqual(tut.step, -1);
});
