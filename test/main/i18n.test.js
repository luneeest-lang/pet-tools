const test = require("node:test");
const assert = require("node:assert");
const { STRINGS, t } = require("../../src/main/i18n.js");
const { buildMenuTemplate } = require("../../src/main/menu.js");

test("every string exists in Korean and English with the same variables", () => {
  const vars = s => (s.match(/\{\w+\}/g) || []).sort().join();
  assert.deepStrictEqual(Object.keys(STRINGS.ko).sort(), Object.keys(STRINGS.en).sort());
  for (const k of Object.keys(STRINGS.ko)) {
    assert.ok(STRINGS.ko[k] && STRINGS.en[k], k);
    assert.strictEqual(vars(STRINGS.ko[k]), vars(STRINGS.en[k]), k);
  }
  assert.strictEqual(t("bubble.unlock", "ko", { move: "기지개" }), "새 동작: 기지개");
});

const handlers = new Proxy({}, { get: (_o, k) => () => k });
const labels = tpl => tpl.filter(i => i.type !== "separator").map(i => i.label);

test("the menu offers feeding, summoning, hiding, adopting, making, settings, about and quit", () => {
  const ko = labels(buildMenuTemplate({ hidden: false, debug: false }, "ko", handlers));
  assert.deepStrictEqual(ko, ["밥 주기", "펫 불러오기", "잠시 숨기기", "새 친구 입양하기", "우리 아이 만들기", "설정", "정보", "종료"]);
  const en = labels(buildMenuTemplate({ hidden: false, debug: false }, "en", handlers));
  assert.deepStrictEqual(en, ["Feed", "Call pet", "Hide for now", "Adopt a new friend", "Make my pet", "Settings", "About", "Quit"]);
});

test("a hidden pet shows 'show again', and log export appears only in diagnostics mode", () => {
  const hidden = labels(buildMenuTemplate({ hidden: true, debug: false }, "ko", handlers));
  assert.ok(hidden.includes("다시 보이기") && !hidden.includes("잠시 숨기기"));
  assert.ok(!hidden.includes("로그 내보내기"));
  const debug = labels(buildMenuTemplate({ hidden: false, debug: true, dev: true }, "ko", handlers));
  assert.ok(!labels(buildMenuTemplate({ hidden: false, debug: false }, "ko", handlers)).includes("진단 모드 켜기"));
  assert.ok(debug.includes("진단 모드 끄기") && debug.includes("로그 내보내기"));
});

test("no menu item is a placeholder for later", () => {
  for (const lang of ["ko", "en", "ja", "zh"]) for (const l of labels(buildMenuTemplate({ hidden: false, debug: true }, lang, handlers)))
    assert.ok(!/준비 중|coming soon|soon/i.test(l), l);
});

test("the two new settings have Korean and English labels", () => {
  for (const k of ["settings.perch", "settings.hideFullscreen"]) {
    assert.ok(STRINGS.ko[k] && STRINGS.en[k], k);
  }
});

test("the hover info fits the pet window: name on its own line, short lines", () => {
  const { bubbleText } = require("../../src/main/i18n.js");
  for (const lang of ["ko", "en", "ja", "zh"]) {
    const text = bubbleText({ kind: "info", name: "Bori", full: 100, mood: 100, affinity: 150 }, lang);
    const lines = text.split("\n");
    assert.strictEqual(lines[0], "Bori");
    assert.ok(lines.length >= 2);
    for (const l of lines) assert.ok(l.length <= 22, `${lang}: "${l}" (${l.length})`);
  }
});

test("restyle appears only when the pet was made by hand", () => {
  assert.ok(!labels(buildMenuTemplate({ hidden: false, debug: false, custom: false }, "ko", handlers)).includes("다시 꾸미기"));
  assert.ok(labels(buildMenuTemplate({ hidden: false, debug: false, custom: true }, "ko", handlers)).includes("다시 꾸미기"));
});

test("hover info shows hearts and the bond name", () => {
  const { bubbleText } = require("../../src/main/i18n.js");
  assert.strictEqual(bubbleText({ kind: "info", name: "보리", full: 70, mood: 60, affinity: 85 }, "ko").split("\n")[2], "♥♥♥♡♡ 단짝 85");
  assert.strictEqual(bubbleText({ kind: "info", name: "Bori", full: 70, mood: 60, affinity: 400 }, "en").split("\n")[2], "♥♥♥♥♥ Family 400");
  assert.strictEqual(bubbleText({ kind: "bond", level: "soul" }, "ko"), "이제 우리는 소울메이트!");
});

test("Japanese and Chinese have every string, with the same placeholders", () => {
  const { STRINGS, LANGS } = require("../../src/main/i18n.js");
  const vars = s => (s.match(/\{\w+\}/g) || []).sort().join();
  assert.deepStrictEqual(LANGS, ["ko", "en", "ja", "zh"]);
  for (const lang of ["ja", "zh"]) for (const k of Object.keys(STRINGS.en)) {
    assert.ok(STRINGS[lang][k], `${lang} ${k}`);
    assert.strictEqual(vars(STRINGS[lang][k]), vars(STRINGS.en[k]), `${lang} ${k}`);
  }
});

test("the app language follows Windows", () => {
  const { langFromLocale } = require("../../src/main/i18n.js");
  assert.deepStrictEqual(["ko", "ja-JP", "zh-CN", "zh-TW", "en-US", "de"].map(langFromLocale), ["ko", "ja", "zh", "zh", "en", "en"]);
});

test("every friend has a Japanese and Chinese breed name", () => {
  const { PRESETS } = require("../../src/sprites/presets.js");
  for (const p of PRESETS) assert.ok(p.breed.ja && p.breed.zh && p.name.ja, p.id);
});

test("tips fit the pet window", () => {
  const { bubbleText } = require("../../src/main/i18n.js");
  for (const lang of ["ko", "en", "ja", "zh"]) for (const key of ["tip.pat", "tip.drag", "tip.tray", "tip.window"]) {
    const text = bubbleText({ kind: "tip", key }, lang);
    assert.ok(text && !text.includes("tip."), `${lang} ${key}`);
    for (const l of text.split("\n")) assert.ok(l.length <= 22, `${lang} ${key}: "${l}"`);
  }
});
