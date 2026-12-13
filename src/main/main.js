// 앱 시작: 저장 불러오기 → 펫 창 → 시뮬레이션 루프(30fps) → 주기적 저장
const path = require("path");
const { app, screen, ipcMain, shell, BrowserWindow, dialog } = require("electron");
const { createTutorial } = require("../core/tutorial.js");
const { loadSave, writeSave } = require("../core/save.js");
const { renderAllFrames } = require("../sprites/frames.js");
const { createPetController, petWindowSize } = require("./petController.js");
const { createPetWindow } = require("./petWindow.js");
const { bubbleText, STRINGS, LANGS, langFromLocale, t } = require("./i18n.js");
const { createTray } = require("./tray.js");
const { openSettings } = require("./settingsWindow.js");
const { openAdopt } = require("./adoptWindow.js");
const { catalog, strip, CATALOG_KEYS } = require("./adoptCatalog.js");
const { openCreate } = require("./createWindow.js");
const { cleanSpec, DEFAULT_BASE } = require("../core/custom.js");
const { ANCHORS } = require("../sprites/recolor.js");
const { nativeImage } = require("electron");
const diag = require("./diagnostics.js");
const { hitTest } = require("./hitTest.js");
const { listWindows, refreshWindow, foregroundHwnd, status: win32Status } = require("./win32/windows.js");
const { toDipWindows } = require("./win32/convert.js");
const { isFullscreen } = require("../core/fullscreen.js");

const FPS = 30, SAVE_EVERY_MS = 5000;

if (!app.requestSingleInstanceLock()) app.quit();

const state = { dev: false, tutorial: null, win: null, controller: null, tray: null, data: null, file: null, lang: "en", hidden: false, debug: false, hooks: [],
  frames: {}, lastHit: null, pointerDown: false, fullscreenHidden: false, lastFloorsLog: "", wins: [] };
process.on("uncaughtException", e => diag.log("uncaught", e.stack || String(e)));
process.on("unhandledRejection", e => diag.log("unhandled", (e && e.stack) || String(e)));

const displaysNow = () => screen.getAllDisplays().map(d => ({ id: d.id, bounds: d.bounds, workArea: d.workArea }));

function sendFrames() {
  const pet = state.controller.getPet();
  const frames = {};
  for (const [key, fr] of renderAllFrames(pet.spec)) frames[key] = { w: fr.w, h: fr.h, px: fr.px, shadow: fr.shadow };
  state.frames = frames;
  const g = state.controller.getGeometry();
  state.win.webContents.send("pet:frames", { frames, px: g.px, footPad: g.footPad });
}

function save() {
  try { writeSave(state.file, state.controller.getSave()); } catch (e) { state.hooks.forEach(h => h("save-error", e)); }
}

// 커서가 펫 그림 위에 있을 때만 창이 클릭을 받는다. Windows의 마우스 이동 전달에 기대지 않고
// 매 틱 커서 위치를 직접 읽는다(창을 숨겼다 보이거나 화면 밖에 나갔다 와도 굳지 않게).
function updateHit() {
  if (!state.win || state.win.isDestroyed()) return;
  const f = state.controller.getFrame();
  const hit = state.pointerDown || (!state.hidden && !state.fullscreenHidden && hitTest({
    frames: state.frames, key: f.key, flip: f.flip, px: state.controller.getGeometry().px,
    win: state.win.getBounds(), cursor: screen.getCursorScreenPoint()
  }));
  if (hit === state.lastHit && Date.now() - (state.lastHitApplied || 0) < 2000) return;
  // 같은 값이어도 2초마다 다시 걸어서, Windows 쪽 설정이 꼬여도 저절로 풀리게 한다.
  state.lastHitApplied = Date.now();
  if (hit === state.lastHit) { state.win.setIgnoreMouseEvents(!hit, { forward: true }); return; }
  state.lastHit = hit;
  if (state.debug) diag.log("hit", { hit, key: f.key, cursor: screen.getCursorScreenPoint(), win: state.win.getBounds(), px: state.controller.getGeometry().px });
  state.win.setIgnoreMouseEvents(!hit, { forward: true });
  state.controller.hover(hit && !state.pointerDown);
}

// 사용자가 숨겼거나, 전체 화면 앱이 앞에 있으면 숨긴다.
function applyVisibility() {
  const hide = state.hidden || state.fullscreenHidden;
  // 창을 숨겼다 다시 띄우면 Windows에서 클릭 통과 설정이 꼬일 수 있어, 창은 띄운 채로 투명하게만 만든다.
  state.win.setOpacity(hide ? 0 : 1);
  if (!state.win.isVisible()) state.win.showInactive();
  state.lastHit = null; // 다시 보일 때 클릭 통과 설정을 새로 건다
}

function toggleHidden() {
  state.hidden = !state.hidden;
  applyVisibility();
  diag.log("hidden", state.hidden);
}

const toDip = r => {
  const rect = { x: r.left, y: r.top, width: r.right - r.left, height: r.bottom - r.top };
  return process.platform === "win32" ? screen.screenToDipRect(null, rect) : rect;
};

// 펫이 올라간 창 하나만 다시 읽어 위치를 갱신한다(0.05초마다). 전체 목록은 0.2초마다.
function pollPerchedWindow(id) {
  const raw = refreshWindow(id);
  const [w] = raw ? toDipWindows([raw], process.pid, toDip) : [];
  const next = state.wins.filter(x => x.id !== id);
  if (w) next.splice(state.wins.findIndex(x => x.id === id), 0, w);
  state.wins = next;
  state.controller.setWindows(next);
}

function pollWindows() {
  const raw = listWindows();
  const wins = toDipWindows(raw, process.pid, toDip);
  state.wins = wins;
  state.controller.setWindows(wins);
  const settings = state.controller.getSave().settings;
  const fgId = foregroundHwnd();
  const full = settings.hideOnFullscreen !== false && isFullscreen(wins.find(w => w.id === fgId) || null, displaysNow());
  if (full !== state.fullscreenHidden) { state.fullscreenHidden = full; applyVisibility(); diag.log("fullscreen", full); }
  if (state.debug) {
    const summary = JSON.stringify(state.controller.getFloors().map(f => [f.id, Math.round(f.x1), Math.round(f.x2), Math.round(f.y)]));
    if (summary !== state.lastFloorsLog) { state.lastFloorsLog = summary; diag.log("floors", summary); }
  }
}

function applyStartup(settings) {
  if (process.platform === "win32" && app.isPackaged) app.setLoginItemSettings({ openAtLogin: !!settings.launchAtStartup });
}

function start() {
  state.lang = LANGS.includes(state.data.settings.language) ? state.data.settings.language : langFromLocale(app.getLocale());
  const firstPet = state.data.pets.find(p => p.id === state.data.activePetIds[0]) || state.data.pets[0];
  state.win = createPetWindow(petWindowSize(firstPet.spec, state.data.settings.scale));
  state.controller = createPetController({
    save: state.data, displays: displaysNow(), now: Date.now(),
    onFrame: f => state.win.webContents.send("pet:show", f),
    onMoveWindow: p => {
      const c = state.controller;
      const { w, h } = c ? petWindowSize(c.getPet().spec, c.getSave().settings.scale) : petWindowSize(firstPet.spec, state.data.settings.scale);
      state.win.setBounds({ x: p.x, y: p.y, width: w, height: h });
    },
    onBubble: b => {
      diag.log("bubble", b.kind);
      state.win.webContents.send("pet:bubble", { ...b, text: bubbleText(b, state.lang) });
      if (state.tutorial && (b.kind === "pat" || b.kind === "feed")) state.tutorial.event(b.kind, Date.now());
    }
  });

  ipcMain.on("pet:ready", () => { sendFrames(); state.win.webContents.send("pet:lang", state.lang); });
  ipcMain.on("pet:pointer", (_e, p) => {
    if (state.debug && p.type !== "move") diag.log("pointer", p);
    state.pointerDown = p.type !== "up";
    if (p.type === "down") state.controller.grab(p.x, p.y, Date.now());
    else if (p.type === "move") state.controller.drag(p.x, p.y);
    else {
      state.controller.release(p.x, p.y, Date.now());
      if (state.tutorial && state.controller.getMode() === "fall") state.tutorial.event("drop", Date.now());
    }
  });
  ipcMain.on("pet:context", () => { state.tray.popup(state.win); state.hooks.forEach(h => h("context")); });

  const handlers = {
    feed: () => { if (state.hidden) toggleHidden(); state.controller.feed(); },
    summon: () => { if (state.hidden) toggleHidden(); state.controller.summon(); diag.log("summon"); },
    toggleHidden,
    settings: () => openSettings(),
    adopt: () => openAdopt(),
    about: () => dialog.showMessageBox({
      type: "none", title: app.getName(), message: app.getName(),
      detail: t("about.body", state.lang, { version: app.getVersion() }), icon: require("./tray.js").petIcon(state.controller.getPet().spec)
    }),
    create: () => openCreate("new"),
    restyle: () => openCreate("restyle"),
    toggleDebug: () => { state.debug = !state.debug; state.win.webContents.send("pet:debug", state.debug); diag.log("debug", state.debug); },
    exportLog: () => {
      const file = diag.exportLog(app.getPath("desktop"), { version: app.getVersion(), os: process.getSystemVersion(), win32: win32Status(), displays: displaysNow(), body: state.controller.getBody(), floors: state.controller.getFloors() });
      shell.showItemInFolder(file);
    },
    quit: () => app.quit()
  };
  const pet = state.controller.getPet();
  state.tray = createTray({ spec: pet.spec, name: pet.name, lang: () => state.lang, getState: () => ({ hidden: state.hidden, debug: state.debug, dev: state.dev, custom: state.controller.getPet().origin === "custom" }), handlers });

  ipcMain.handle("settings:get", () => {
    const settings = state.controller.getSave().settings;
    const table = STRINGS[state.lang];
    const text = {};
    for (const k of ["title", "size", "size2", "size3", "size4", "startup", "language", "close", "behavior", "perch", "hideFullscreen"]) text[k] = table["settings." + k];
    return { settings, text, lang: state.lang };
  });
  ipcMain.handle("settings:set", (_e, patch) => {
    const settings = state.controller.getSave().settings;
    if (patch.scale && [2, 3, 4].includes(patch.scale)) {
      state.controller.setScale(patch.scale);
      const g = state.controller.getGeometry();
      state.win.webContents.send("pet:scale", { px: g.px, footPad: g.footPad });
    }
    if (typeof patch.launchAtStartup === "boolean") { settings.launchAtStartup = patch.launchAtStartup; applyStartup(settings); }
    if (typeof patch.perchOnWindows === "boolean") state.controller.setPerch(patch.perchOnWindows);
    if (typeof patch.hideOnFullscreen === "boolean") settings.hideOnFullscreen = patch.hideOnFullscreen;
    if (LANGS.includes(patch.language)) { settings.language = patch.language; state.lang = patch.language; state.win.webContents.send("pet:lang", state.lang); }
    diag.log("settings", patch);
    save();
    return settings;
  });
  ipcMain.on("settings:close", e => BrowserWindow.fromWebContents(e.sender)?.close());

  ipcMain.handle("adopt:get", () => {
    const table = STRINGS[state.lang];
    const text = {};
    for (const k of Object.keys(table)) if (k.startsWith("adopt.")) text[k.slice(6)] = table[k];
    const items = catalog(state.controller.getSave(), state.lang).map(({ strip, ...it }) => ({
      ...it, w: strip.w, h: strip.h,
      image: nativeImage.createFromBitmap(strip.buf, { width: strip.width, height: strip.height }).toDataURL()
    }));
    return { text, items, lang: state.lang };
  });
  ipcMain.handle("adopt:choose", (e, { presetId, name } = {}) => {
    const pet = state.controller.adopt(String(presetId || ""), typeof name === "string" ? name : "", state.lang);
    if (!pet) return false;
    diag.log("adopt", { presetId });
    if (state.hidden) toggleHidden();
    sendFrames();
    state.tray.refresh(pet.spec, pet.name);
    save();
    BrowserWindow.fromWebContents(e.sender)?.close();
    return true;
  });
  ipcMain.on("adopt:close", e => BrowserWindow.fromWebContents(e.sender)?.close());
  ipcMain.on("adopt:toCreate", e => { BrowserWindow.fromWebContents(e.sender)?.close(); openCreate("new"); });

  // 우리 아이 만들기
  const stripImage = spec => {
    const s = strip(renderAllFrames(spec), CATALOG_KEYS);
    return { keys: CATALOG_KEYS, w: s.w, h: s.h, image: nativeImage.createFromBitmap(s.buf, { width: s.width, height: s.height }).toDataURL() };
  };
  ipcMain.handle("create:get", (_e, mode) => {
    const table = STRINGS[state.lang];
    const text = {};
    for (const k of Object.keys(table)) if (k.startsWith("create.")) text[k.slice(7)] = table[k];
    const pet = state.controller.getPet();
    const restyle = mode === "restyle" && pet.origin === "custom";
    // 바탕 친구 목록(원래 색 그림)과 각 친구의 원래 털색
    const bases = catalog(state.controller.getSave(), state.lang).map(({ strip: s, ...it }) => {
      const preset = require("../sprites/presets.js").PRESETS.find(p => p.id === it.id);
      const anchor = ANCHORS[preset.spec.pack] || {};
      return { id: it.id, name: preset.name[state.lang] || preset.name.en, breed: it.breed, species: it.species, w: s.w, h: s.h,
        image: nativeImage.createFromBitmap(s.buf, { width: s.width, height: s.height }).toDataURL(), main: anchor.main || null, second: anchor.second || null };
    });
    let spec;
    if (restyle && pet.spec.base) spec = { base: pet.spec.base, colors: pet.spec.recolor || {} };
    else if (restyle) spec = { base: DEFAULT_BASE[pet.spec.species] || "shiba", colors: { main: pet.spec.colors?.main, second: pet.spec.colors?.second } };
    else spec = { base: DEFAULT_BASE.dog, colors: {} };
    return { text, lang: state.lang, mode: restyle ? "restyle" : "new", bases, spec, name: restyle ? pet.name : "" };
  });
  ipcMain.handle("create:preview", (_e, spec) => stripImage(cleanSpec(spec)));
  ipcMain.handle("create:save", (e, { mode, spec, name } = {}) => {
    const c = state.controller;
    const pet = mode === "restyle" ? c.editActive(spec, name) : c.createCustom(spec, name, state.lang);
    if (!pet) return false;
    diag.log("create", { mode, species: pet.spec.species });
    if (state.hidden) toggleHidden();
    sendFrames();
    state.tray.refresh(pet.spec, pet.name);
    save();
    BrowserWindow.fromWebContents(e.sender)?.close();
    return true;
  });
  ipcMain.on("create:close", e => BrowserWindow.fromWebContents(e.sender)?.close());
  applyStartup(state.controller.getSave().settings);

  const refresh = () => { diag.log("displays", displaysNow()); state.controller.setDisplays(displaysNow()); };
  screen.on("display-added", refresh);
  screen.on("display-removed", refresh);
  screen.on("display-metrics-changed", refresh);

  // 움직임 간격은 단조 시계(시스템 시각 변경에 영향 없음)로, 수치 계산은 실제 시각으로 한다.
  let last = performance.now();
  setInterval(() => {
    const mono = performance.now();
    const dt = (mono - last) / 1000;
    last = mono;
    state.controller.tick(dt, Date.now());
    updateHit();
  }, 1000 / FPS);
  setInterval(save, SAVE_EVERY_MS);
  diag.log("win32", win32Status());
  let polls = 0;
  // 진단: 메인 스레드가 멈췄던 시간(창 목록 읽기 등)을 기록한다.
  let lastBeat = Date.now();
  setInterval(() => {
    const gap = Date.now() - lastBeat;
    if (gap > 500) diag.log("stall", { ms: gap });
    lastBeat = Date.now();
  }, 100);
  setInterval(() => {
    polls++;
    const t0 = Date.now();
    const perched = /^win:/.test(state.controller.getBody().floorId || "") ? state.controller.getBody().floorId.split(":")[1] : null;
    try {
      if (polls % 4 === 0) pollWindows();
      else if (perched) pollPerchedWindow(perched);
    } catch (e) { diag.log("poll-error", e.stack || String(e)); }
    const took = Date.now() - t0;
    if (took > 100) diag.log("slow-poll", { ms: took, windows: state.wins.length });
  }, 50);
  state.hooks.forEach(h => h("started"));
}

app.whenReady().then(() => {
  state.dev = !app.isPackaged || process.argv.includes("--diagnostics");
  state.file = path.join(app.getPath("userData"), "save.json");
  const lang = langFromLocale(app.getLocale());
  const loaded = loadSave(state.file, Date.now(), lang);
  state.data = loaded.data;
  diag.log("start", { recovered: loaded.recovered, fresh: !!loaded.fresh, lang, version: app.getVersion() });
  try { start(); } catch (e) { diag.log("start-failed", e.stack || String(e)); throw e; }
  // 처음 실행하면 함께 지낼 친구부터 고르게 한다(그동안 보리가 기다린다).
  if (loaded.fresh) {
    // 첫 실행 안내: 친구를 고르고(또는 입양 창을 닫고) 나면 펫이 말풍선으로 쓰는 법을 알려 준다.
    state.tutorial = createTutorial({
      say: key => state.win.webContents.send("pet:bubble", { kind: "tip", text: bubbleText({ kind: "tip", key }, state.lang) }),
      done: () => { state.controller.getSave().settings.tutorialDone = true; save(); }
    });
    setInterval(() => state.tutorial.tick(Date.now()), 500);
    openAdopt().once("closed", () => state.tutorial.start(Date.now()));
  }
});

app.on("before-quit", () => { if (state.controller) save(); });
app.on("window-all-closed", () => { /* 트레이 앱: 창이 없어도 종료하지 않는다 */ });

module.exports = { state, sendFrames, save };
