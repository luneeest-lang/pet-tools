// 입양 창: 친구들이 제자리에서 꼬리를 흔들고 눈을 깜빡인다. 고른 친구는 아래 무대에서 걸어 다닌다.
(async () => {
  const $ = id => document.getElementById(id);
  const { text, items, lang } = await window.adoptApi.get();
  document.documentElement.lang = lang || "en";
  document.title = text.title;
  $("title").textContent = text.title; $("intro").textContent = text.intro;
  $("tabAll").textContent = text.all; $("tabDogs").textContent = text.dogs; $("tabCats").textContent = text.cats;
  $("toCreate").textContent = text.toCreate + " →";
  $("toCreate").addEventListener("click", () => window.adoptApi.toCreate());
  $("random").textContent = text.random; $("nameLabel").textContent = text.name;

  // 그림 띠를 불러 둔다.
  await Promise.all(items.map(it => new Promise(res => { it.img = new Image(); it.img.onload = res; it.img.onerror = res; it.img.src = it.image; })));
  const idx = (it, key) => it.keys.indexOf(key);
  function drawFrame(g, it, key, x, y, scale, flip) {
    const i = Math.max(0, idx(it, key));
    g.save();
    g.imageSmoothingEnabled = false;
    if (flip) { g.translate(x + it.w * scale, y); g.scale(-1, 1); x = 0; y = 0; }
    g.drawImage(it.img, i * it.w, 0, it.w, it.h, x, y, it.w * scale, it.h * scale);
    g.restore();
  }

  let filter = "all";
  let selected = items.find(i => i.active) || items[0];
  const grid = $("grid");
  const cards = new Map();
  items.forEach((it, n) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "card"; b.setAttribute("role", "option");
    const cv = document.createElement("canvas");
    cv.width = 96; cv.height = 80;
    const name = document.createElement("div"); name.className = "name"; name.textContent = it.name;
    const breed = document.createElement("div"); breed.className = "breed"; breed.textContent = it.breed;
    b.append(cv, name, breed);
    if (it.active || it.owned) {
      const badge = document.createElement("span");
      badge.className = "badge" + (it.active ? "" : " owned");
      badge.textContent = it.active ? text.livingWith : text.owned;
      b.append(badge);
    }
    b.addEventListener("click", () => select(it));
    b.addEventListener("dblclick", () => adopt());
    grid.append(b);
    cards.set(it, { el: b, g: cv.getContext("2d"), offset: n * 0.37 });
  });

  function applyFilter() {
    document.querySelectorAll(".tabs button").forEach(t => t.setAttribute("aria-pressed", String(t.dataset.filter === filter)));
    for (const [it, c] of cards) c.el.hidden = !(filter === "all" || it.species === filter);
  }
  document.querySelectorAll(".tabs button").forEach(t => t.addEventListener("click", () => { filter = t.dataset.filter; applyFilter(); }));

  // 무대 위 큰 펫: 걷다가 가끔 앉는다.
  const stage = $("stage"), big = $("big"), bg = big.getContext("2d");
  let walker = null;
  function select(it) {
    selected = it;
    for (const [x, c] of cards) c.el.setAttribute("aria-selected", String(x === it));
    $("who").innerHTML = "";
    $("who").append(document.createTextNode(it.name));
    const sp = document.createElement("span"); sp.textContent = it.breed; $("who").append(sp);
    $("name").value = it.name;
    const btn = $("adopt");
    btn.textContent = it.active ? text.current : it.owned ? text.bring : text.adopt;
    btn.disabled = false;
    const scale = Math.max(1, Math.floor(168 / it.h));
    big.width = it.w * scale; big.height = it.h * scale;
    walker = { it, scale, x: (stage.clientWidth - big.width) / 2, dir: 1, sitUntil: 0, nextSit: 3 };
    cards.get(it).el.scrollIntoView({ block: "nearest" });
  }

  function adopt() {
    if (!selected) return;
    const name = $("name").value.trim();
    if (selected.active && (!name || name === selected.name)) { window.adoptApi.close(); return; }
    $("adopt").disabled = true;
    window.adoptApi.choose(selected.id, name).then(ok => { if (!ok) $("adopt").disabled = false; });
  }
  $("adopt").addEventListener("click", adopt);
  $("name").addEventListener("keydown", e => { if (e.key === "Enter") adopt(); });
  $("name").addEventListener("input", () => {
    if (selected.active) $("adopt").textContent = $("name").value.trim() && $("name").value.trim() !== selected.name ? text.adopt : text.current;
  });
  $("random").addEventListener("click", () => {
    const pool = items.filter(it => it !== selected && (filter === "all" || it.species === filter));
    if (pool.length) select(pool[Math.floor(Math.random() * pool.length)]);
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000), t = now / 1000;
    last = now;
    for (const [it, c] of cards) {
      if (c.el.hidden) continue;
      const lt = t + c.offset;
      const key = lt % 4.2 < 0.18 ? "sit:0:blink" : (Math.floor(lt * 2.5) % 2 ? "sit:1:" : "sit:0:");
      const scale = Math.max(1, Math.floor(Math.min(96 / it.w, 80 / it.h)));
      c.g.clearRect(0, 0, 96, 80);
      drawFrame(c.g, it, key, Math.round((96 - it.w * scale) / 2), 80 - it.h * scale, scale, false);
    }
    if (walker) {
      const w = walker, room = stage.clientWidth - big.width;
      let key;
      if (t < w.sitUntil) key = Math.floor(t * 2.5) % 2 ? "sit:1:" : "sit:0:happy";
      else {
        w.x += w.dir * 46 * dt;
        if (w.x < 0) { w.x = 0; w.dir = 1; }
        if (w.x > room) { w.x = room; w.dir = -1; }
        w.nextSit -= dt;
        if (w.nextSit <= 0) { w.sitUntil = t + 1.8; w.nextSit = 4 + Math.random() * 3; }
        key = `walk:${Math.floor(t * 9) % 6}:`;
      }
      big.style.left = Math.round(w.x) + "px";
      bg.clearRect(0, 0, big.width, big.height);
      drawFrame(bg, w.it, key, 0, 0, w.scale, w.dir < 0);
    }
    requestAnimationFrame(frame);
  }
  applyFilter();
  select(selected);
  requestAnimationFrame(frame);
})();
