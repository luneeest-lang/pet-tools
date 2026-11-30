const test = require("node:test");
const assert = require("node:assert");
const { cleanSpec, cleanName } = require("../../src/core/custom.js");
const { renderAllFrames } = require("../../src/sprites/frames.js");
const { defaultSave, createCustom, editCustom } = require("../../src/core/save.js");

test("unknown or missing choices fall back to sensible defaults", () => {
  const s = cleanSpec({ species: "dragon", ears: "wings", tail: "spiky", pattern: ["muzzle", "lasers"], colors: { main: "red" }, eye: 5, pack: "shiba-gemini" });
  assert.deepStrictEqual(s.species, "dog");
  assert.strictEqual(s.ears, "pointy");
  assert.strictEqual(s.tail, "curl");
  assert.deepStrictEqual(s.pattern, ["muzzle"]);
  assert.strictEqual(s.colors.main, "#d9a066");
  assert.strictEqual(s.colors.second, null);
  assert.strictEqual(s.pack, undefined);
});

test("cats only take cat tails, and folded ears are allowed", () => {
  const s = cleanSpec({ species: "cat", ears: "floppy", tail: "curl", colors: { main: "#AABBCC", second: "#FFFFFF" } });
  assert.deepStrictEqual([s.ears, s.tail, s.colors.main, s.colors.second], ["floppy", "long", "#aabbcc", "#ffffff"]);
});

test("every combination of choices can be drawn", () => {
  for (const species of ["dog", "cat"]) for (const ears of ["pointy", "floppy", "cat"]) for (const tail of ["curl", "plume", "long"]) for (const fluffy of [false, true]) {
    const spec = cleanSpec({ species, ears, tail, fluffy, pattern: ["muzzle", "belly", "socks", "brows", "blaze", "stripes", "tuxedo"], colors: { main: "#222222", second: "#fafafa" } });
    const frames = renderAllFrames(spec);
    assert.ok(frames.get("walk:0:").px.some(Boolean));
  }
});

test("names are trimmed, capped and fall back", () => {
  assert.strictEqual(cleanName("  콩이  ", "x"), "콩이");
  assert.strictEqual(cleanName("", "우리 아이"), "우리 아이");
  assert.strictEqual(cleanName("a".repeat(40), "x").length, 20);
});

test("making a pet adds a custom pet and makes it active; editing keeps its bond", () => {
  const s = defaultSave(0, "ko");
  const pet = createCustom(s, { species: "cat", colors: { main: "#333333" } }, "", 5, "ko");
  assert.deepStrictEqual([pet.origin, pet.name, s.activePetIds[0], s.pets.length], ["custom", "우리 아이", pet.id, 2]);
  pet.affinity.points = 33;
  editCustom(pet, { species: "dog", colors: { main: "#ffffff" } }, "흰둥이");
  assert.deepStrictEqual([pet.spec.species, pet.name, pet.affinity.points], ["dog", "흰둥이", 33]);
  assert.strictEqual(editCustom(s.pets[0], {}, "x"), null);
});

test("a pet based on a friend keeps that friend's picture and only stores the new coat colors", () => {
  const s = cleanSpec({ base: "corgi", colors: { main: "#333333", second: "#EEEEEE" }, ears: "x" });
  assert.deepStrictEqual(s, { base: "corgi", species: "dog", pack: "corgi-gemini", recolor: { main: "#333333", second: "#eeeeee" } });
  assert.deepStrictEqual(cleanSpec({ base: "cheese" }), { base: "cheese", species: "cat", pack: "cheese-gemini" });
  assert.strictEqual(cleanSpec({ base: "dragon", species: "cat" }).base, undefined);
});

test("recoloring changes the coat but keeps the drawing and the eyes", () => {
  const plain = renderAllFrames(cleanSpec({ base: "shiba" })).get("sit:0:");
  const black = renderAllFrames(cleanSpec({ base: "shiba", colors: { main: "#222222" } })).get("sit:0:");
  assert.strictEqual(plain.px.length, black.px.length);
  let changed = 0, same = 0;
  plain.px.forEach((c, i) => { assert.strictEqual(!!c, !!black.px[i]); if (c && c !== black.px[i]) changed++; else if (c) same++; });
  assert.ok(changed > same, `changed ${changed} same ${same}`);
});
