// 그림 묶음 다시 칠하기: 준비된 친구 그림(Gemini)을 바탕으로, 털색·흰 부분 색만 사용자가 고른 색으로 바꾼다.
// 팔레트의 각 색을 OKLab으로 보고, 바탕 친구의 털색(ANCHORS)과 같은 계열이면 명암 차이를 유지한 채 새 색으로 옮긴다.
// 눈, 코, 볼, 혀, 외곽선처럼 다른 계열의 색은 그대로 둔다.

// 바탕 친구별 기준색: 그림 묶음 팔레트에서 가장 많이 쓰인 털색(main)과 흰 부분 색(second)
const ANCHORS = {
  "shiba-gemini": { main: "#f48440", second: "#f9dbb0" },
  "maltese-gemini": { main: "#fbf7ee" },
  "blacktan-gemini": { main: "#2b292e", second: "#d7965d" },
  "cheese-gemini": { main: "#fa8d2c", second: "#f6ddad" },
  "munchkin-gemini": { main: "#37353b", second: "#fdfdfe" },
  "russian-gemini": { main: "#859cbb" },
  "corgi-gemini": { main: "#ed6124", second: "#fefefe" },
  "poodle-gemini": { main: "#eb9b5c" },
  "jindo-gemini": { main: "#f9eddb" },
  "maltipoo-gemini": { main: "#f3d1a5", second: "#fdfcf8" },
  "blackcat-gemini": { main: "#392d3d" },
  "persian-gemini": { main: "#effdfe" },
  "scottishfold-gemini": { main: "#968475", second: "#f0e5cb" }
};

const toLin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = v => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

function hexToOklch(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = toLin(((n >> 16) & 255) / 255), g = toLin(((n >> 8) & 255) / 255), b = toLin((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
}

function oklchToHex({ L, C, h }) {
  const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return "#" + rgb.map(v => Math.round(Math.min(1, Math.max(0, toSrgb(Math.min(1, Math.max(0, v))))) * 255).toString(16).padStart(2, "0")).join("");
}

const hueDiff = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const NEUTRAL = 0.045;

// 팔레트 색 c가 기준색 a와 같은 털 계열인지, 얼마나 가까운지(작을수록 가까움). 아니면 Infinity.
function match(c, a) {
  if (c.L < 0.16) return Infinity; // 외곽선·눈동자는 그대로
  if (a.C > NEUTRAL) {
    if (c.C < a.C * 0.3) return Infinity;
    const dh = hueDiff(c.h, a.h);
    // 그림자 색은 붉은·보라 쪽으로 기울어 칠해진 경우가 많아, 털색보다 어둡고 채도가 충분하면 더 넓게 본다.
    const shadow = c.L < a.L - 0.05 && c.C >= a.C * 0.5;
    if (dh > (shadow ? 32 : 22)) return Infinity;
    return dh / 22 + Math.abs(c.L - a.L);
  }
  if (c.C > NEUTRAL + 0.02) return Infinity;
  const dL = Math.abs(c.L - a.L);
  return dL <= 0.3 ? dL : Infinity;
}

// 밝기: 기준색보다 어두운 쪽은 비율로, 밝은 쪽은 남은 여유 안에서 옮긴다(명암 단계가 유지되게).
function mapL(cL, aL, nL) {
  if (cL <= aL) return nL * (cL / aL);
  return nL + (1 - nL) * ((cL - aL) / Math.max(1e-6, 1 - aL));
}

function shift(c, a, n) {
  const L = mapL(c.L, a.L, n.L);
  let C, h;
  if (a.C > NEUTRAL) { C = n.C * (c.C / a.C); h = n.h + (((c.h - a.h + 540) % 360) - 180); }
  else { C = n.C; h = n.h; }
  // 아주 밝거나 어두운 색은 채도를 줄인다(흰 털이 형광색이 되지 않게).
  C *= Math.min(1, 4 * Math.min(L, 1 - L) + 0.15);
  return oklchToHex({ L, C, h });
}

// palette: 바탕 그림 묶음의 팔레트, colors: { main, second } (second가 없으면 흰 부분은 그대로)
function recolorPalette(packId, palette, colors) {
  const anchor = ANCHORS[packId];
  if (!anchor || !colors || !colors.main) return palette.slice();
  const A = { main: hexToOklch(anchor.main), second: anchor.second ? hexToOklch(anchor.second) : null };
  const N = { main: hexToOklch(colors.main), second: colors.second ? hexToOklch(colors.second) : null };
  return palette.map(hex => {
    const c = hexToOklch(hex);
    const dm = match(c, A.main), ds = A.second ? match(c, A.second) : Infinity;
    if (dm === Infinity && ds === Infinity) return hex;
    if (ds < dm) return N.second ? shift(c, A.second, N.second) : hex;
    return shift(c, A.main, N.main);
  });
}

module.exports = { ANCHORS, recolorPalette, hexToOklch, oklchToHex };
