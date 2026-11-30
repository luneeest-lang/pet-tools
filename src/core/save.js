// 저장 파일: userData/save.json. 깨지면 옆으로 치워 두고 새로 시작한다.
const fs = require("fs");
const path = require("path");
const { PRESETS } = require("../sprites/presets.js");
const { newAffinity } = require("./affinity.js");
const { cleanSpec, cleanName } = require("./custom.js");

const DEFAULT_SETTINGS = { scale: 3, perchOnWindows: true, hideOnFullscreen: true, launchAtStartup: true };

function adoptPreset(presetId, now, lang) {
  const preset = PRESETS.find(p => p.id === presetId);
  return {
    id: `p${now.toString(36)}`,
    name: preset.name[lang] || preset.name.en,
    createdAt: new Date(now).toISOString(),
    origin: "adopted",
    presetId,
    spec: JSON.parse(JSON.stringify(preset.spec)),
    stats: { full: 70, mood: 65, updatedAt: now },
    affinity: newAffinity(),
    accessories: [],
    position: null
  };
}

// 입양 창에서 고른 친구를 데려온다. 같은 친구를 전에 입양했으면 그 아이(친밀도 그대로)를 다시 데려오고,
// 처음이면 새로 입양한다. 이름을 주면 바꾼다. 데려온 아이가 함께 지내는 펫이 된다.
function adoptInto(data, presetId, name, now, lang) {
  if (!PRESETS.some(p => p.id === presetId)) return null;
  let pet = data.pets.find(p => p.origin === "adopted" && p.presetId === presetId);
  if (!pet) {
    pet = adoptPreset(presetId, now, lang);
    while (data.pets.some(p => p.id === pet.id)) pet.id += "x";
    data.pets.push(pet);
  }
  const clean = typeof name === "string" ? name.trim().slice(0, 20) : "";
  if (clean) pet.name = clean;
  data.activePetIds = [pet.id];
  return pet;
}

// 우리 아이 만들기: 새 펫을 만들어 함께 지내는 펫으로 삼는다.
function createCustom(data, spec, name, now, lang) {
  const pet = {
    id: `p${now.toString(36)}`,
    name: cleanName(name, lang === "ko" ? "우리 아이" : "My pet"),
    createdAt: new Date(now).toISOString(),
    origin: "custom",
    spec: cleanSpec(spec),
    stats: { full: 70, mood: 65, updatedAt: now },
    affinity: newAffinity(),
    accessories: [],
    position: null
  };
  while (data.pets.some(p => p.id === pet.id)) pet.id += "x";
  data.pets.push(pet);
  data.activePetIds = [pet.id];
  return pet;
}

// 다시 꾸미기: 직접 만든 펫의 생김새와 이름만 바꾼다(친밀도·상태는 그대로).
function editCustom(pet, spec, name) {
  if (!pet || pet.origin !== "custom") return null;
  pet.spec = cleanSpec(spec);
  pet.name = cleanName(name, pet.name);
  return pet;
}

function defaultSave(now, lang) {
  const pet = adoptPreset("shiba", now, lang);
  return { version: 1, activePetIds: [pet.id], pets: [pet], settings: { ...DEFAULT_SETTINGS, language: lang } };
}

const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);
const num = (v, d) => (typeof v === "number" && Number.isFinite(v) ? v : d);

// 그릴 수 있는 펫인지: 스펙이 있거나, 아는 추천 조합 id가 있어야 한다.
function repairPet(p, now) {
  if (!isObj(p)) return null;
  let spec = isObj(p.spec) && (p.spec.species === "dog" || p.spec.species === "cat") ? p.spec : null;
  if (!spec && p.presetId) { const preset = PRESETS.find(x => x.id === p.presetId); if (preset) spec = JSON.parse(JSON.stringify(preset.spec)); }
  if (!spec) return null;
  // 입양한 친구의 추천 조합에 새 그림 묶음이 생겼으면 그 그림으로 바꾼다.
  const preset = p.origin === "adopted" && PRESETS.find(x => x.id === p.presetId);
  if (preset && preset.spec.pack && spec.pack !== preset.spec.pack) spec = { ...spec, pack: preset.spec.pack };
  const st = isObj(p.stats) ? p.stats : {};
  const aff = isObj(p.affinity) ? p.affinity : {};
  return {
    ...p,
    id: typeof p.id === "string" && p.id ? p.id : `p${now.toString(36)}`,
    name: typeof p.name === "string" ? p.name : "",
    spec,
    stats: { ...st, full: num(st.full, 70), mood: num(st.mood, 65), updatedAt: num(st.updatedAt, now) },
    affinity: { ...newAffinity(), ...aff, points: num(aff.points, 0), unlocked: Array.isArray(aff.unlocked) ? aff.unlocked : [] },
    accessories: Array.isArray(p.accessories) ? p.accessories : []
  };
}

// 빠진 필드를 기본값으로 채우고, 모르는 필드는 그대로 둔다.
function migrate(raw, now, lang) {
  const base = defaultSave(now, lang);
  const data = { ...raw, version: 1 };
  data.settings = { ...base.settings, ...(isObj(raw.settings) ? raw.settings : {}) };
  const pets = (Array.isArray(raw.pets) ? raw.pets : []).map(p => repairPet(p, now)).filter(Boolean);
  data.pets = pets.length ? pets : base.pets;
  const ids = new Set(data.pets.map(p => p.id));
  const active = (Array.isArray(raw.activePetIds) ? raw.activePetIds : []).filter(id => ids.has(id));
  data.activePetIds = active.length ? active : [data.pets[0].id];
  return data;
}

function loadSave(file, now, lang) {
  if (!fs.existsSync(file)) return { data: defaultSave(now, lang), recovered: false, fresh: true };
  let raw = null;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) { raw = null; }
  if (!isObj(raw)) {
    // 옆으로 치우지 못해도(백신·동기화 프로그램이 잡고 있을 때) 기본값으로 시작한다.
    try { fs.renameSync(file, path.join(path.dirname(file), `save.broken-${Date.now()}.json`)); } catch (e) { /* 다음 저장 때 덮어쓴다 */ }
    return { data: defaultSave(now, lang), recovered: true };
  }
  return { data: migrate(raw, now, lang), recovered: false };
}

function writeSave(file, data) {
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

module.exports = { defaultSave, adoptPreset, adoptInto, createCustom, editCustom, migrate, loadSave, writeSave, DEFAULT_SETTINGS };
