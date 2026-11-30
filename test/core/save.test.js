const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), os = require("os"), path = require("path");
const { defaultSave, migrate, loadSave, writeSave } = require("../../src/core/save.js");

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "pet-save-"));
const NOW = Date.UTC(2026, 10, 26, 10);

test("default save adopts Bori with starting stats and settings", () => {
  const s = defaultSave(NOW, "ko");
  assert.strictEqual(s.version, 1);
  assert.strictEqual(s.pets.length, 1);
  const p = s.pets[0];
  assert.deepStrictEqual([p.origin, p.presetId, p.name], ["adopted", "shiba", "보리"]);
  assert.deepStrictEqual([p.stats.full, p.stats.mood, p.affinity.points], [70, 65, 0]);
  assert.deepStrictEqual(s.activePetIds, [p.id]);
  assert.deepStrictEqual(s.settings, { scale: 3, perchOnWindows: true, hideOnFullscreen: true, launchAtStartup: true, language: "ko" });
  assert.strictEqual(defaultSave(NOW, "en").pets[0].name, "Bori");
});

test("a missing file gives the default and does not create a file", () => {
  const file = path.join(tmp(), "save.json");
  const r = loadSave(file, NOW, "en");
  assert.strictEqual(r.recovered, false);
  assert.strictEqual(r.data.pets[0].name, "Bori");
  assert.strictEqual(fs.existsSync(file), false);
});

test("what is written reads back the same and leaves no temp file", () => {
  const dir = tmp(), file = path.join(dir, "save.json");
  const data = defaultSave(NOW, "ko");
  data.pets[0].affinity.points = 42;
  writeSave(file, data);
  assert.deepStrictEqual(loadSave(file, NOW, "ko").data, data);
  assert.deepStrictEqual(fs.readdirSync(dir), ["save.json"]);
});

for (const [label, content] of [["broken JSON", '{"version":1,"pets":[{'], ["an empty file", ""]]) {
  test(`${label} is set aside and the app starts fresh`, () => {
    const dir = tmp(), file = path.join(dir, "save.json");
    fs.writeFileSync(file, content);
    const r = loadSave(file, NOW, "ko");
    assert.strictEqual(r.recovered, true);
    assert.strictEqual(r.data.pets[0].presetId, "shiba");
    const broken = fs.readdirSync(dir).filter(n => /^save\.broken-\d+\.json$/.test(n));
    assert.strictEqual(broken.length, 1);
    assert.strictEqual(fs.readFileSync(path.join(dir, broken[0]), "utf8"), content);
    assert.strictEqual(fs.existsSync(file), false);
  });
}

test("an empty pet list gets the default pet and a dangling active id is repaired", () => {
  const empty = migrate({ version: 1, pets: [], settings: { scale: 2 } }, NOW, "ko");
  assert.strictEqual(empty.pets.length, 1);
  assert.strictEqual(empty.settings.scale, 2);
  assert.strictEqual(empty.settings.language, "ko");
  const s = defaultSave(NOW, "ko");
  s.activePetIds = ["nope"];
  assert.deepStrictEqual(migrate(s, NOW, "ko").activePetIds, [s.pets[0].id]);
});

test("unknown fields survive a round trip", () => {
  const s = defaultSave(NOW, "ko");
  s.future = 1;
  s.pets[0].accessories = [{ id: "hat" }];
  const m = migrate(JSON.parse(JSON.stringify(s)), NOW, "ko");
  assert.strictEqual(m.future, 1);
  assert.deepStrictEqual(m.pets[0].accessories, [{ id: "hat" }]);
});

for (const [label, raw] of [["a null pet", { version: 1, pets: [null] }], ["a pet without a spec", { version: 1, pets: [{ id: "x" }] }], ["pets that is not a list", { version: 1, pets: "nope" }]]) {
  test(`a save with ${label} still gives a drawable pet`, () => {
    const dir = tmp(), file = path.join(dir, "save.json");
    fs.writeFileSync(file, JSON.stringify(raw));
    const r = loadSave(file, NOW, "ko");
    assert.ok(r.data.pets.length >= 1);
    for (const p of r.data.pets) assert.ok(p && p.spec && p.spec.species && Number.isFinite(p.stats.full) && Number.isFinite(p.stats.mood), JSON.stringify(p));
  });
}

test("garbage stats are replaced with numbers", () => {
  const s = defaultSave(NOW, "ko");
  s.pets[0].stats = { full: "a lot", mood: null, updatedAt: "yesterday" };
  const m = migrate(s, NOW, "ko");
  assert.deepStrictEqual([m.pets[0].stats.full, m.pets[0].stats.mood, m.pets[0].stats.updatedAt], [70, 65, NOW]);
});

test("if the broken file cannot be moved aside, the app still starts from defaults", () => {
  const dir = tmp(), file = path.join(dir, "save.json");
  fs.writeFileSync(file, "{oops");
  const rename = fs.renameSync;
  fs.renameSync = () => { throw Object.assign(new Error("busy"), { code: "EBUSY" }); };
  try {
    const r = loadSave(file, NOW, "ko");
    assert.strictEqual(r.recovered, true);
    assert.strictEqual(r.data.pets[0].presetId, "shiba");
  } finally { fs.renameSync = rename; }
});

test("an adopted Bori from before the Gemini art switches to the new art", () => {
  const s = defaultSave(NOW, "ko");
  delete s.pets[0].spec.pack;
  const m = migrate(JSON.parse(JSON.stringify(s)), NOW, "ko");
  assert.strictEqual(m.pets[0].spec.pack, "shiba-gemini");
});

const { adoptInto } = require("../../src/core/save.js");

test("adopting a new friend adds it and makes it the active pet", () => {
  const s = defaultSave(NOW, "ko");
  const pet = adoptInto(s, "corgi", "", NOW + 1000, "ko");
  assert.strictEqual(pet.name, "콩이");
  assert.strictEqual(s.pets.length, 2);
  assert.deepStrictEqual(s.activePetIds, [pet.id]);
  assert.notStrictEqual(pet.id, s.pets[0].id);
});

test("adopting the same friend again brings back the same pet with its bond, renamed if asked", () => {
  const s = defaultSave(NOW, "ko");
  const first = adoptInto(s, "corgi", "", NOW, "ko");
  first.affinity.points = 42;
  adoptInto(s, "shiba", "", NOW, "ko");
  const back = adoptInto(s, "corgi", "  콩콩이  ", NOW, "ko");
  assert.strictEqual(back, first);
  assert.strictEqual(back.affinity.points, 42);
  assert.strictEqual(back.name, "콩콩이");
  assert.strictEqual(s.pets.length, 2);
});

test("adopting an unknown friend changes nothing", () => {
  const s = defaultSave(NOW, "ko");
  assert.strictEqual(adoptInto(s, "dragon", "", NOW, "ko"), null);
  assert.strictEqual(s.pets.length, 1);
});

test("a missing save file is reported as a first run", () => {
  const file = path.join(tmp(), "save.json");
  assert.strictEqual(loadSave(file, NOW, "en").fresh, true);
});
