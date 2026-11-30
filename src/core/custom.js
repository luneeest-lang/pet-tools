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

function cleanSpec(input) {
  const src = input && typeof input === "object" ? input : {};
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

module.exports = { cleanSpec, cleanName, SPECIES, EARS, TAILS, PATTERNS, DEFAULTS };
