// 입양 창에 보여 줄 친구 목록. 친구마다 몇 가지 동작 그림을 가로 띠 하나(BGRA)로 이어 붙여 보낸다.
// Electron에 의존하지 않는다(띠를 이미지로 바꾸는 일은 main.js가 한다).
const { PRESETS } = require("../sprites/presets.js");
const { renderAllFrames } = require("../sprites/frames.js");

const CATALOG_KEYS = ["sit:0:", "sit:1:", "sit:0:blink", "sit:0:happy", "walk:0:", "walk:1:", "walk:2:", "walk:3:", "walk:4:", "walk:5:"];

// 그림들을 같은 크기 칸에 발끝·가운데를 맞춰 가로로 이어 붙인다.
function strip(frames, keys) {
  const list = keys.map(k => frames.get(k));
  const w = Math.max(...list.map(f => f.w)), h = Math.max(...list.map(f => f.h));
  const width = w * list.length, buf = Buffer.alloc(width * h * 4);
  list.forEach((fr, n) => {
    const ox = n * w + Math.floor((w - fr.w) / 2), oy = h - fr.h;
    for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) {
      const col = fr.px[y * fr.w + x];
      if (!col) continue;
      const v = parseInt(col.slice(1), 16), i = ((oy + y) * width + ox + x) * 4;
      buf[i] = v & 255; buf[i + 1] = (v >> 8) & 255; buf[i + 2] = (v >> 16) & 255; buf[i + 3] = 255;
    }
  });
  return { buf, width, height: h, w, h };
}

function catalog(data, lang) {
  const active = data.pets.find(p => p.id === data.activePetIds[0]);
  return PRESETS.map(p => {
    const owned = data.pets.find(x => x.origin === "adopted" && x.presetId === p.id);
    return {
      id: p.id,
      name: owned ? owned.name : (p.name[lang] || p.name.en),
      breed: p.breed ? (p.breed[lang] || p.breed.en) : "",
      species: p.spec.species,
      keys: CATALOG_KEYS,
      strip: strip(renderAllFrames(p.spec), CATALOG_KEYS),
      owned: !!owned,
      active: !!(active && active.origin === "adopted" && active.presetId === p.id)
    };
  });
}

module.exports = { catalog, strip, CATALOG_KEYS };
