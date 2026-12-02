// 우리 아이 만들기: 생김새가 닮은 친구를 고르고, 사진에서 털색을 클릭해 고르면 그 친구 그림이 우리 아이 색으로 바뀐다.
// 사진은 이 창 안에서만 쓰고 어디에도 보내거나 저장하지 않는다(뽑은 색만 쓴다).
(async () => {
  const $ = id => document.getElementById(id);
  const mode = new URLSearchParams(location.search).get("mode") || "new";
  const init = await window.createApi.get(mode);
  const { text, bases } = init;
  document.documentElement.lang = init.lang || "en";
  let spec = { base: init.spec.base, colors: { main: init.spec.colors.main || null, second: init.spec.colors.second || null } };
  const title = init.mode === "restyle" ? text.restyleTitle : text.title;
  document.title = title; $("title").textContent = title;
  const label = { photoHint: "photoHint", choose: "choose", pickHint: "pickHint", privacy: "privacy", speciesLabel: "species", dogLabel: "dog", catLabel: "cat",
    baseLabel: "base", baseHint: "baseHint", colorsLabel: "colors", mainLabel: "main", secondLabel: "second", keepSecond: "keep", reset: "reset",
    nameLabel: "name", cancel: "cancel" };
  for (const [id, k] of Object.entries(label)) if (text[k]) $(id).textContent = text[k];
  $("send").textContent = init.mode === "restyle" ? text.save : text.send;
  $("name").value = init.name;

  const baseOf = id => bases.find(b => b.id === id) || bases[0];
  let species = baseOf(spec.base).species;

  // 닮은 친구 목록(원래 색 그림)
  const baseButtons = new Map();
  await Promise.all(bases.map(b => new Promise(res => { b.img = new Image(); b.img.onload = res; b.img.onerror = res; b.img.src = b.image; })));
  for (const b of bases) {
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "base"; btn.title = `${b.name} · ${b.breed}`;
    const cv = document.createElement("canvas"); cv.width = 58; cv.height = 48;
    const g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    const k = Math.min(58 / b.w, 48 / b.h);
    g.drawImage(b.img, 0, 0, b.w, b.h, (58 - b.w * k) / 2, 48 - b.h * k, b.w * k, b.h * k);
    const name = document.createElement("span"); name.textContent = b.breed;
    btn.append(cv, name);
    btn.addEventListener("click", () => { spec = { ...spec, base: b.id }; changed(); });
    $("baseGrid").append(btn);
    baseButtons.set(b.id, btn);
  }

  function syncForm() {
    document.querySelectorAll("input[name=species]").forEach(r => { r.checked = r.value === species; });
    for (const [id, btn] of baseButtons) { const b = baseOf(id); btn.hidden = b.species !== species; btn.setAttribute("aria-pressed", String(id === spec.base)); }
    const base = baseOf(spec.base);
    const main = spec.colors.main || base.main || "#999999";
    $("swMain").style.background = main; $("cMain").value = main;
    const second = spec.colors.second || base.second;
    $("swSecond").parentElement.style.display = base.second ? "" : "none";
    $("swSecond").style.background = second || "#ffffff"; $("cSecond").value = second || "#ffffff";
  }

  // 미리보기: 바뀔 때마다 메인에서 그림 띠를 받아 걷다가 앉는 모습을 보여 준다.
  const stage = $("stage"), big = $("big"), bg = big.getContext("2d");
  let pv = null, walker = { x: 40, dir: 1, sitUntil: 0, nextSit: 3 }, reqId = 0, timer = null;
  const outSpec = () => ({ base: spec.base, colors: spec.colors.main ? { main: spec.colors.main, second: spec.colors.second } : {} });
  function refresh() {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const id = ++reqId;
      const r = await window.createApi.preview(outSpec());
      if (id !== reqId) return;
      const img = new Image();
      img.onload = () => {
        const scale = Math.max(1, Math.floor(138 / r.h));
        pv = { ...r, img, scale };
        big.width = r.w * scale; big.height = r.h * scale;
      };
      img.src = r.image;
    }, 60);
  }
  function changed() { syncForm(); refresh(); }

  document.querySelectorAll("input[name=species]").forEach(r => r.addEventListener("change", () => {
    species = r.value;
    if (baseOf(spec.base).species !== species) spec = { ...spec, base: (bases.find(b => b.species === species) || bases[0]).id };
    changed();
  }));
  $("cMain").addEventListener("input", e => { spec = { ...spec, colors: { ...spec.colors, main: e.target.value } }; changed(); });
  $("cSecond").addEventListener("input", e => {
    spec = { ...spec, colors: { main: spec.colors.main || baseOf(spec.base).main, second: e.target.value } }; changed();
  });
  $("keepSecond").addEventListener("click", () => { spec = { ...spec, colors: { ...spec.colors, second: null } }; changed(); });
  $("reset").addEventListener("click", () => { spec = { ...spec, colors: { main: null, second: null } }; changed(); });

  // 사진에서 색 고르기: 고를 칸(털색·흰 부분)을 누른 뒤 사진을 클릭한다.
  let target = "main";
  const swatchButtons = [$("swMain"), $("swSecond")];
  function setTarget(t) { target = t; swatchButtons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.target === t))); }
  swatchButtons.forEach(b => b.addEventListener("click", () => setTarget(b.dataset.target)));
  setTarget("main");

  const drop = $("drop"), photo = $("photo"), pg = photo.getContext("2d", { willReadFrequently: true });
  function loadFile(file) {
    if (!file || !/^image\//.test(file.type)) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const box = drop.getBoundingClientRect();
      const k = Math.min(1, (box.width - 8) / img.width, (box.height - 8) / img.height);
      photo.width = Math.max(1, Math.round(img.width * k)); photo.height = Math.max(1, Math.round(img.height * k));
      pg.drawImage(img, 0, 0, photo.width, photo.height);
      URL.revokeObjectURL(url);
      drop.classList.add("has");
    };
    img.src = url;
  }
  // 클릭한 곳 둘레(반지름 6픽셀)의 평균색
  function sampleAt(x, y) {
    const r = 6, x0 = Math.max(0, x - r), y0 = Math.max(0, y - r);
    const w = Math.min(photo.width, x + r + 1) - x0, h = Math.min(photo.height, y + r + 1) - y0;
    const d = pg.getImageData(x0, y0, w, h).data;
    let n = 0, R = 0, G = 0, B = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if ((x0 + i - x) ** 2 + (y0 + j - y) ** 2 > r * r) continue;
      const o = (j * w + i) * 4; R += d[o]; G += d[o + 1]; B += d[o + 2]; n++;
    }
    const hex = v => Math.round(v / n).toString(16).padStart(2, "0");
    return "#" + hex(R) + hex(G) + hex(B);
  }
  photo.addEventListener("click", e => {
    const rect = photo.getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left) * photo.width / rect.width), y = Math.round((e.clientY - rect.top) * photo.height / rect.height);
    const col = sampleAt(x, y);
    if (target === "second") spec = { ...spec, colors: { main: spec.colors.main || baseOf(spec.base).main, second: col } };
    else spec = { ...spec, colors: { ...spec.colors, main: col } };
    const ring = $("ring"), box = drop.getBoundingClientRect();
    ring.style.left = (e.clientX - box.left) + "px"; ring.style.top = (e.clientY - box.top) + "px"; ring.style.display = "block";
    // 털색을 고르면, 흰 부분이 있는 친구는 다음 클릭으로 흰 부분 색을 고르도록 넘긴다.
    if (target === "main" && baseOf(spec.base).second) setTarget("second");
    changed();
  });
  $("choose").addEventListener("click", () => $("file").click());
  $("file").addEventListener("change", e => loadFile(e.target.files[0]));
  ["dragenter", "dragover"].forEach(ev => document.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach(ev => document.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
  document.addEventListener("drop", e => loadFile(e.dataTransfer.files[0]));

  $("send").addEventListener("click", async () => {
    $("send").disabled = true;
    const ok = await window.createApi.save(init.mode, outSpec(), $("name").value);
    if (!ok) $("send").disabled = false;
  });
  $("cancel").addEventListener("click", () => window.createApi.close());

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000), t = now / 1000;
    last = now;
    if (pv) {
      const w = walker, room = stage.clientWidth - big.width;
      let key;
      if (t < w.sitUntil) key = t % 3 < 0.15 ? "sit:0:blink" : Math.floor(t * 2.5) % 2 ? "sit:1:" : "sit:0:";
      else {
        w.x += w.dir * 40 * dt;
        if (w.x < 0) { w.x = 0; w.dir = 1; }
        if (w.x > room) { w.x = Math.max(0, room); w.dir = -1; }
        w.nextSit -= dt;
        if (w.nextSit <= 0) { w.sitUntil = t + 2.2; w.nextSit = 4 + Math.random() * 3; }
        key = `walk:${Math.floor(t * 9) % 6}:`;
      }
      big.style.left = Math.round(w.x) + "px";
      bg.clearRect(0, 0, big.width, big.height);
      const i = Math.max(0, pv.keys.indexOf(key));
      bg.save(); bg.imageSmoothingEnabled = false;
      if (w.dir < 0) { bg.translate(big.width, 0); bg.scale(-1, 1); }
      bg.drawImage(pv.img, i * pv.w, 0, pv.w, pv.h, 0, 0, pv.w * pv.scale, pv.h * pv.scale);
      bg.restore();
    }
    requestAnimationFrame(frame);
  }
  syncForm();
  refresh();
  requestAnimationFrame(frame);
})();
