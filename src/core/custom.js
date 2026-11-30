// 우리 아이 만들기 창에서 고른 항목 → 그릴 수 있는 펫 스펙. 모르는 값은 버리고 기본값으로 채운다.
const SPECIES = ["dog", "cat"];
const EARS = { dog: ["pointy", "floppy"], cat: ["cat", "floppy"] };
const TAILS = { dog: ["curl", "plume"], cat: ["long"] };
const PATTERNS = ["muzzle", "belly", "socks", "brows", "blaze", "stripes", "tuxedo"];
const DEFAULTS = {
  dog: { species: "dog", ears: "pointy", tail: "curl", pattern: ["muzzle", "belly"], fluffy: false, colors: { main: "#d9a066", second: "#f8efe2" }, eye: "#5a3a2e" },
  cat: { species: "cat", ears: "cat", tail: "long", pattern: ["muzzle", "belly"], fluffy: false, colors: { main: "#9a9aa6", second: "#f4f1ec" }, eye: "#8fbf5a" }
};

const isHex = v => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);
// 바탕 친구(그림 묶음)로 만드는 우리 아이: 생김새는 그 친구 그림, 털색·흰 부분 색만 바꾼다.
const DEFAULT_BASE = { dog: "shiba", cat: "cheese" };

function cleanBaseSpec(src) {
  const { PRESETS } = require("../sprites/presets.js");
  const preset = PRESETS.find(p => p.id === src.base && p.spec.pack);
  if (!preset) return null;
  const colors = src.colors && typeof src.colors === "object" ? src.colors : (src.recolor || {});
  const main = isHex(colors.main) ? colors.main.toLowerCase() : null;
  const second = isHex(colors.second) ? colors.second.toLowerCase() : null;
  const spec = { base: preset.id, species: preset.spec.species, pack: preset.spec.pack };
  if (main) spec.recolor = { main, second };
  return spec;
}

function cleanSpec(input) {
  const src = input && typeof input === "object" ? input : {};
  if (typeof src.base === "string") { const s = cleanBaseSpec(src); if (s) return s; }
  const species = SPECIES.includes(src.species) ? src.species : "dog";
  const d = DEFAULTS[species];
  const colors = src.colors && typeof src.colors === "object" ? src.colors : {};
  return {
    species,
    ears: EARS[species].includes(src.ears) ? src.ears : d.ears,
    tail: TAILS[species].includes(src.tail) ? src.tail : d.tail,
    pattern: Array.isArray(src.pattern) ? PATTERNS.filter(p => src.pattern.includes(p)) : [...d.pattern],
    fluffy: !!src.fluffy,
    colors: { main: isHex(colors.main) ? colors.main.toLowerCase() : d.colors.main, second: isHex(colors.second) ? colors.second.toLowerCase() : null },
    eye: isHex(src.eye) ? src.eye.toLowerCase() : d.eye
  };
}

const cleanName = (name, fallback) => {
  const n = typeof name === "string" ? name.trim().slice(0, 20) : "";
  return n || fallback;
};

module.exports = { cleanSpec, cleanName, DEFAULT_BASE, SPECIES, EARS, TAILS, PATTERNS, DEFAULTS };
