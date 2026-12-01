// AI 캐릭터 시트(초록 배경) → 앱 그림 묶음(src/sprites/packs/<id>.json)
// 실행: node tools/import-pack.js tools/packs/shiba-gemini.json
// 1) 초록 배경 지우기 2) 칸 자르기 3) 몸에서 떨어진 작은 조각(효과선·반짝이) 지우기
// 4) 도트 한 칸 크기(sourceScale)로 다시 찍기 5) 발 높이·가운데 맞추기 6) 색 수 줄이기(모든 그림 같은 팔레트)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

async function main() {
  const cfgPath = process.argv[2];
  const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  const root = path.join(__dirname, "..");
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const sheets = {};
  for (const [id, s] of Object.entries(cfg.sheets)) sheets[id] = { ...s, url: "data:image/png;base64," + fs.readFileSync(path.join(root, s.file)).toString("base64") };
  const pack = await page.evaluate(processAll, { cfg, sheets });
  if (pack.shifts && Object.keys(pack.shifts).length) console.log("  aligned:", JSON.stringify(pack.shifts));
  delete pack.shifts;
  await browser.close();
  const out = path.join(root, "src", "sprites", "packs", cfg.id + ".json");
  fs.writeFileSync(out, JSON.stringify(pack));
  console.log(`${out}: ${Object.keys(pack.frames).length} frames, ${pack.palette.length} colors`);
}

// 브라우저 안에서 실행된다.
async function processAll({ cfg, sheets }) {
  const { cols, rows, baseRow } = cfg;
  // 초록이 빨강·파랑보다 뚜렷하게 강하면 배경(털 가장자리에 섞인 초록 테두리 포함). 털·크림·보라 그림자는 빨강이 초록 이상이다.
  const isBg = (r, g, b) => g - r > 12 && g - b > 12;

  async function load(url) {
    const img = new Image(); img.src = url; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    return { w: img.width, h: img.height, d: g.getImageData(0, 0, img.width, img.height).data };
  }

  function cutCell(im, grid, index) {
    const [gc, gr] = grid, cw = Math.floor(im.w / gc), ch = Math.floor(im.h / gr);
    const cx = (index % gc) * cw, cy = Math.floor(index / gc) * ch;
    // 배경: 칸 가장자리와 이어진 초록(느슨한 기준) + 어디든 아주 밝은 배경 초록(엄격한 기준).
    // 그래서 몸 안에 갇힌 초록 눈동자는 지워지지 않고, 꼬리 고리 안쪽 배경은 지워진다.
    const px = (x, y) => ((cy + y) * im.w + cx + x) * 4;
    const loose = new Uint8Array(cw * ch), bg = new Uint8Array(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const i = px(x, y), r = im.d[i], g = im.d[i + 1], b = im.d[i + 2];
      if (isBg(r, g, b)) loose[y * cw + x] = 1;
      if (g > 170 && g - Math.max(r, b) > 90) bg[y * cw + x] = 1;
    }
    const stack = [];
    for (let x = 0; x < cw; x++) { stack.push(x, (ch - 1) * cw + x); }
    for (let y = 0; y < ch; y++) { stack.push(y * cw, y * cw + cw - 1); }
    for (let k = 0; k < cw * ch; k++) bg[k] = 0;
    const seen = new Uint8Array(cw * ch);
    while (stack.length) {
      const k = stack.pop();
      if (seen[k] || !loose[k]) continue;
      seen[k] = 1; bg[k] = 1;
      const x = k % cw, y = (k - x) / cw;
      if (x > 0) stack.push(k - 1); if (x < cw - 1) stack.push(k + 1);
      if (y > 0) stack.push(k - cw); if (y < ch - 1) stack.push(k + cw);
    }
    // 몸 안쪽에 갇힌 초록 덩어리: 평균 색이 배경처럼 밝은 초록이거나 아주 크면(꼬리 고리 안쪽) 배경,
    // 어두운 초록의 작은 덩어리(눈동자)는 남긴다.
    for (let k0 = 0; k0 < cw * ch; k0++) {
      if (!loose[k0] || seen[k0]) continue;
      const comp = [k0]; seen[k0] = 1;
      let sr = 0, sg = 0, sb = 0;
      for (let n = 0; n < comp.length; n++) {
        const k = comp[n], x = k % cw, y = (k - x) / cw, i = px(x, y);
        sr += im.d[i]; sg += im.d[i + 1]; sb += im.d[i + 2];
        for (const kk of [x > 0 ? k - 1 : -1, x < cw - 1 ? k + 1 : -1, y > 0 ? k - cw : -1, y < ch - 1 ? k + cw : -1])
          if (kk >= 0 && loose[kk] && !seen[kk]) { seen[kk] = 1; comp.push(kk); }
      }
      const n = comp.length, mr = sr / n, mg = sg / n, mb = sb / n;
      // 배경 초록은 초록이 빨강·파랑보다 압도적으로 강하다(눈동자 초록은 차이가 작다).
      // keepInnerGreen:false — 초록 눈이 없는 친구는 몸 안의 초록 얼룩(배경이 번진 자국)을 모두 지운다.
      // innerGreenTop: 눈은 머리에 있으므로, 칸 높이의 이 비율보다 아래에 갇힌 초록(다리 사이 배경)은 지운다.
      let cyAvg = 0; for (const k of comp) cyAvg += Math.floor(k / cw); cyAvg /= n;
      const below = cfg.innerGreenTop && cyAvg > ch * cfg.innerGreenTop;
      if (below || cfg.keepInnerGreen === false || mg - Math.max(mr, mb) > 80 || n > 2500) for (const k of comp) bg[k] = 1;
    }
    const rgba = new Uint8ClampedArray(cw * ch * 4);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      if (bg[y * cw + x]) continue;
      const i = px(x, y), o = (y * cw + x) * 4;
      rgba[o] = im.d[i]; rgba[o + 1] = im.d[i + 1]; rgba[o + 2] = im.d[i + 2]; rgba[o + 3] = 255;
    }
    return { w: cw, h: ch, rgba };
  }

  // 가장 큰 덩어리의 10%보다 작은 조각은 지운다(효과선, 반짝이, 옆 칸에서 넘어온 부스러기).
  function keepMain(cell) {
    const { w, h, rgba } = cell, label = new Int32Array(w * h).fill(-1), sizes = [];
    for (let i = 0; i < w * h; i++) {
      if (!rgba[i * 4 + 3] || label[i] >= 0) continue;
      const id = sizes.length, stack = [i]; label[i] = id; let n = 0;
      while (stack.length) {
        const k = stack.pop(); n++;
        const x = k % w, y = (k - x) / w;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const kk = ny * w + nx;
          if (rgba[kk * 4 + 3] && label[kk] < 0) { label[kk] = id; stack.push(kk); }
        }
      }
      sizes.push(n);
    }
    const max = Math.max(0, ...sizes);
    for (let i = 0; i < w * h; i++) if (label[i] >= 0 && sizes[label[i]] < max * 0.1) rgba[i * 4 + 3] = 0;
    return cell;
  }

  // 도트 한 칸(s×s) 안에서 가장 흔한 색으로 다시 찍는다. 발 끝을 baseRow에, 가로 가운데를 cols/2에 맞춘다.
  // s: 원본 그림에서 도트 한 칸의 크기. 칸이 큰 시트(2x2 등)는 sheets.<id>.sourceScale로 따로 정한다.
  function resample(cell, flip, s) {
    const { w, h, rgba } = cell;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rgba[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const out = new Array(cols * rows).fill(null);
    if (x1 < 0) return out;
    const midX = (x0 + x1 + 1) / 2;
    for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
      const sx = midX + (gx - cols / 2) * s, sy = y1 + 1 - (baseRow + 1 - gy) * s;
      const counts = new Map(); let opaque = 0, total = 0, dn = 0; const dsum = [0, 0, 0];
      for (let yy = Math.floor(sy); yy < Math.floor(sy + s); yy++) for (let xx = Math.floor(sx); xx < Math.floor(sx + s); xx++) {
        total++;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const i = (yy * w + xx) * 4;
        if (!rgba[i + 3]) continue;
        opaque++;
        if (0.3 * rgba[i] + 0.59 * rgba[i + 1] + 0.11 * rgba[i + 2] < 100) { dn++; dsum[0] += rgba[i]; dsum[1] += rgba[i + 1]; dsum[2] += rgba[i + 2]; }
        const key = ((rgba[i] >> 3) << 10) | ((rgba[i + 1] >> 3) << 5) | (rgba[i + 2] >> 3);
        const c = counts.get(key) || [0, 0, 0, 0];
        c[0]++; c[1] += rgba[i]; c[2] += rgba[i + 1]; c[3] += rgba[i + 2];
        counts.set(key, c);
      }
      // darkEdge: 가는 외곽선이 도트 격자와 어긋나 점선처럼 끊기는 그림은, 몸 가장자리 칸(배경이 섞인 칸)의 1/4 이상이 외곽선이면 외곽선 색으로 찍는다.
      // 몸 안쪽(눈 등)에는 쓰지 않는다. 눈 속 하이라이트가 지워지기 때문이다.
      const out_i = gy * cols + (flip ? cols - 1 - gx : gx);
      if (cfg.darkEdge && opaque < total && dn >= total * 0.25 && opaque >= total * 0.3) { out[out_i] = [dsum[0] / dn, dsum[1] / dn, dsum[2] / dn]; continue; }
      if (opaque < total * 0.5) continue;
      let best = null; for (const c of counts.values()) if (!best || c[0] > best[0]) best = c;
      out[out_i] = [best[1] / best[0], best[2] / best[0], best[3] / best[0]];
    }
    return out;
  }

  const images = {};
  for (const [id, sh] of Object.entries(sheets)) images[id] = await load(sh.url);
  const raw = {};
  // 매달리기 그림에 AI가 그려 넣은 가로 막대(가는 선)를 지운다: 칸 폭의 40% 넘게 이어진 어두운 줄에서,
  // 위나 아래에 몸이 없는 어두운 칸만 지운다(몸 외곽선은 남는다).
  function stripLine(cell) {
    const { w, h, rgba } = cell;
    const dark = i => rgba[i * 4 + 3] && 0.3 * rgba[i * 4] + 0.59 * rgba[i * 4 + 1] + 0.11 * rgba[i * 4 + 2] < 90;
    for (let y = 1; y < h - 1; y++) {
      let n = 0;
      for (let x = 0; x < w; x++) if (dark(y * w + x)) n++;
      if (n < w * 0.4) continue;
      for (let yy = y - 2; yy <= y + 2; yy++) {
        if (yy < 1 || yy >= h - 1) continue;
        for (let x = 0; x < w; x++) {
          const i = yy * w + x;
          if (!dark(i)) continue;
          let above = false, below = false;
          for (let k = 1; k <= 4; k++) {
            if (yy - k >= 0 && rgba[((yy - k) * w + x) * 4 + 3] && !dark((yy - k) * w + x)) above = true;
            if (yy + k < h && rgba[((yy + k) * w + x) * 4 + 3] && !dark((yy + k) * w + x)) below = true;
          }
          if (!(above && below)) rgba[i * 4 + 3] = 0;
        }
      }
    }
    return cell;
  }

  for (const [key, [sheet, index, opts]] of Object.entries(cfg.frames)) {
    let cell = cutCell(images[sheet], sheets[sheet].grid, index);
    // clipX: 칸 안에서 남길 가로 범위(옆 칸 그림이 붙어 넘어온 경우 잘라낸다)
    if (opts && opts.clipX) {
      const [a, b] = opts.clipX;
      for (let y = 0; y < cell.h; y++) for (let x = 0; x < cell.w; x++) if (x < a || x >= b) cell.rgba[(y * cell.w + x) * 4 + 3] = 0;
    }
    // clipY: 칸 안에서 남길 세로 범위(위·아래 칸 그림이 넘어온 경우)
    if (opts && opts.clipY) {
      const [a, b] = opts.clipY;
      for (let y = 0; y < cell.h; y++) if (y < a || y >= b) for (let x = 0; x < cell.w; x++) cell.rgba[(y * cell.w + x) * 4 + 3] = 0;
    }
    if (opts && opts.stripLine) cell = stripLine(cell);
    raw[key] = resample(keepMain(cell), opts && opts.flip, sheets[sheet].sourceScale || cfg.sourceScale);
  }

  // 같은 동작의 그림들(걷기 6장, 앉기·눈 깜빡임·웃기 등)은 각자 가운데에 맞추면 다리·꼬리 때문에 몸이 좌우로 흔들린다.
  // 머리·몸통(위쪽 60%)이 첫 그림과 가장 많이 겹치도록 가로로 옮겨 맞춘다.
  const shifts = {};
  function alignGroup(prefix, refKey) {
    const ref = raw[refKey];
    if (!ref) return;
    const top = Math.floor(rows * 0.6);
    for (const key of Object.keys(raw)) {
      if (!key.startsWith(prefix) || key === refKey) continue;
      const fr = raw[key];
      let best = 0, bestScore = -Infinity;
      for (let dx = -8; dx <= 8; dx++) {
        let score = 0;
        for (let y = 0; y < top; y++) for (let x = 0; x < cols; x++) {
          const sx = x - dx;
          const a = !!ref[y * cols + x], b = sx >= 0 && sx < cols && !!fr[y * cols + sx];
          score += a && b ? 1 : a !== b ? -1 : 0;
        }
        if (score > bestScore || (score === bestScore && Math.abs(dx) < Math.abs(best))) { bestScore = score; best = dx; }
      }
      if (!best) continue;
      shifts[key] = best;
      const out = new Array(cols * rows).fill(null);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const sx = x - best; if (sx >= 0 && sx < cols) out[y * cols + x] = fr[y * cols + sx]; }
      raw[key] = out;
    }
  }
  if (cfg.align !== false) { alignGroup("walk:", "walk:0:"); alignGroup("sit:", "sit:0:"); alignGroup("sleep:", "sleep:0:"); alignGroup("held:", "held:0:"); }

  // 팔레트: 기준 시트 그림들의 색을 k-평균으로 모은다. 모든 그림을 이 팔레트로 칠해 색을 통일한다.
  const sample = [];
  // 눈·볼처럼 작지만 채도가 높은 색이 털색에 묻히지 않게, 채도 높은 색은 가중치를 준다(cfg.vividWeight).
  const vivid = cfg.vividWeight || 1;
  for (const [key, [sheet]] of Object.entries(cfg.frames)) if (cfg.paletteFrom.includes(sheet)) for (const c of raw[key]) if (c) {
    sample.push(c);
    if (vivid > 1 && Math.max(...c) - Math.min(...c) > 60) for (let i = 1; i < vivid; i++) sample.push(c);
  }
  const k = cfg.paletteSize;
  const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  sample.sort((a, b) => lum(a) - lum(b));
  let centers = Array.from({ length: k }, (_, i) => sample[Math.floor((i + 0.5) * sample.length / k)].slice());
  const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const nearest = c => { let bi = 0, bd = Infinity; centers.forEach((m, i) => { const d = dist(c, m); if (d < bd) { bd = d; bi = i; } }); return bi; };
  for (let it = 0; it < 12; it++) {
    const acc = centers.map(() => [0, 0, 0, 0]);
    for (const c of sample) { const i = nearest(c); acc[i][0] += c[0]; acc[i][1] += c[1]; acc[i][2] += c[2]; acc[i][3]++; }
    centers = centers.map((m, i) => (acc[i][3] ? [acc[i][0] / acc[i][3], acc[i][1] / acc[i][3], acc[i][2] / acc[i][3]] : m));
  }
  const hex = c => "#" + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
  const palette = centers.map(hex);
  const digits = "0123456789abcdefghijklmnopqrstuvwxyz";
  const frames = {};
  for (const [key, px] of Object.entries(raw)) frames[key] = px.map(c => (c ? digits[nearest(c)] : ".")).join("");
  return { id: cfg.id, cols, rows, baseRow, palette, frames, shifts };
}

main().catch(e => { console.error(e); process.exit(1); });
