// 우리 아이 만들기: 사진에서 털색을 클릭해 고르고, 귀·꼬리·무늬를 고르면 미리보기 펫이 바로 바뀐다.
// 사진은 이 창 안에서만 쓰고 어디에도 보내거나 저장하지 않는다(뽑은 색만 쓴다).
(async () => {
  const $ = id => document.getElementById(id);
  const mode = new URLSearchParams(location.search).get("mode") || "new";
  const init = await window.createApi.get(mode);
  const { text, options } = init;
  let spec = init.spec;
  const title = init.mode === "restyle" ? text.restyleTitle : text.title;
  document.title = title; $("title").textContent = title;
  const label = { photoHint: "photoHint", choose: "choose", pickHint: "pickHint", privacy: "privacy", speciesLabel: "species", dogLabel: "dog", catLabel: "cat",
    colorsLabel: "main", mainLabel: "main", secondLabel: "second", eyeLabel: "eye", noSecond: "noSecond", earsLabel: "ears", tailLabel: "tail",
    fluffyLabel: "fluffy", patternLabel: "pattern", nameLabel: "name", cancel: "cancel" };
  for (const [id, k] of Object.entries(label)) if (text[k]) $(id).textContent = text[k];
  $("colorsLabel").textContent = [text.main, text.second, text.eye].join(" · ");
  $("send").textContent = init.mode === "restyle" ? text.save : text.send;
  $("name").value = init.name;

  // 무늬 체크 상자
  for (const p of options.patterns) {
    const l = document.createElement("label");
    l.innerHTML = `<input type="checkbox" value="${p}"><span></span>`;
    l.querySelector("span").textContent = text[p] || p;
    $("patterns").append(l);
  }
  const optText = { pointy: text.earsPointy, floppy: text.earsFloppy, cat: text.earsCat, curl: text.tailCurl, plume: text.tailPlume, long: text.tailLong };
  function fillSelect(sel, values, value) {
    sel.innerHTML = "";
    for (const v of values) { const o = document.createElement("option"); o.value = v; o.textContent = optText[v] || v; sel.append(o); }
    sel.value = values.includes(value) ? value : values[0];
  }

  function syncForm() {
    document.querySelectorAll("input[name=species]").forEach(r => { r.checked = r.value === spec.species; });
    fillSelect($("ears"), options.ears[spec.species], spec.ears);
    fillSelect($("tail"), options.tails[spec.species], spec.tail);
    $("tail").disabled = options.tails[spec.species].length < 2;
    $("fluffy").checked = spec.fluffy;
    document.querySelectorAll("#patterns input").forEach(c => { c.checked = spec.pattern.includes(c.value); });
    $("swMain").style.background = spec.colors.main; $("cMain").value = spec.colors.main;
    const second = spec.colors.second;
    $("swSecond").style.background = second || "repeating-linear-gradient(45deg, transparent 0 5px, rgba(127,127,127,.35) 5px 10px)";
    $("cSecond").value = second || "#ffffff";
    $("swEye").style.background = spec.eye; $("cEye").value = spec.eye;
  }

  function readForm() {
    spec = {
      ...spec,
      ears: $("ears").value, tail: $("tail").value, fluffy: $("fluffy").checked,
      pattern: [...document.querySelectorAll("#patterns input:checked")].map(c => c.value)
    };
  }

  // 미리보기: 바뀔 때마다 메인에서 그림 띠를 받아 걷다가 앉는 모습을 보여 준다.
  const stage = $("stage"), big = $("big"), bg = big.getContext("2d");
  let pv = null, walker = { x: 40, dir: 1, sitUntil: 0, nextSit: 3 }, reqId = 0, timer = null;
  function refresh() {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const id = ++reqId;
      const r = await window.createApi.preview(spec);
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
    const d = options.defaults[r.value];
    spec = { ...spec, species: r.value, ears: d.ears, tail: d.tail };
    changed();
  }));
  ["ears", "tail", "fluffy"].forEach(id => $(id).addEventListener("change", () => { readForm(); changed(); }));
  $("patterns").addEventListener("change", () => { readForm(); changed(); });
  $("cMain").addEventListener("input", e => { spec = { ...spec, colors: { ...spec.colors, main: e.target.value } }; changed(); });
  $("cSecond").addEventListener("input", e => { spec = { ...spec, colors: { ...spec.colors, second: e.target.value } }; changed(); });
  $("cEye").addEventListener("input", e => { spec = { ...spec, eye: e.target.value }; changed(); });
  $("noSecond").addEventListener("click", () => { spec = { ...spec, colors: { ...spec.colors, second: null } }; changed(); });

  // 사진에서 색 고르기: 고를 칸(털색·흰 부분·눈 색)을 누른 뒤 사진을 클릭한다.
  let target = "main";
  const swatchButtons = [$("swMain"), $("swSecond"), $("swEye")];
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
    if (target === "eye") spec = { ...spec, eye: col };
    else spec = { ...spec, colors: { ...spec.colors, [target]: col } };
    const ring = $("ring"), box = drop.getBoundingClientRect();
    ring.style.left = (e.clientX - box.left) + "px"; ring.style.top = (e.clientY - box.top) + "px"; ring.style.display = "block";
    // 털색을 고르면 다음 클릭은 흰 부분을 고르도록 넘긴다.
    if (target === "main") setTarget("second");
    changed();
  });
  $("choose").addEventListener("click", () => $("file").click());
  $("file").addEventListener("change", e => loadFile(e.target.files[0]));
  ["dragenter", "dragover"].forEach(ev => document.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach(ev => document.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
  document.addEventListener("drop", e => loadFile(e.dataTransfer.files[0]));

  $("send").addEventListener("click", async () => {
    $("send").disabled = true;
    readForm();
    const ok = await window.createApi.save(init.mode, spec, $("name").value);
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
