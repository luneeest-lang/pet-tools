// 화면 문구 (한국어, 영어)
const STRINGS = {
  ko: {
    "bubble.feed": "냠냠, 맛있어!",
    "bubble.pat": "헤헤, 좋아요",
    "bubble.sleeping": "쿨쿨... 자는 중이에요",
    "bubble.woke": "잘 잤다!",
    "bubble.unlock": "새 동작: {move}",
    "bubble.info": "{name}\n배부름 {full} · 기분 {mood}\n{hearts} {bond} {affinity}",
    "bubble.bond": "이제 우리는 {bond}!",
    "bond.new": "새 친구", "bond.friend": "친구", "bond.good": "좋은 친구", "bond.best": "단짝", "bond.soul": "소울메이트", "bond.family": "가족",
    "move.stretch": "기지개", "move.roll": "뒹굴기", "move.chase": "꼬리 잡기",
    "menu.feed": "밥 주기", "menu.summon": "펫 불러오기", "menu.hide": "잠시 숨기기", "menu.show": "다시 보이기",
    "menu.settings": "설정", "menu.debugOn": "진단 모드 켜기", "menu.debugOff": "진단 모드 끄기",
    "menu.exportLog": "로그 내보내기", "menu.quit": "종료",
    "settings.title": "설정", "settings.size": "크기", "settings.size2": "작게 (2배)", "settings.size3": "보통 (3배)", "settings.size4": "크게 (4배)",
    "settings.startup": "Windows를 켤 때 자동으로 실행", "settings.language": "언어", "settings.close": "닫기",
    "settings.behavior": "행동", "settings.perch": "열린 창 위에 올라가기", "settings.hideFullscreen": "게임·영상을 전체 화면으로 볼 때 숨기기",
    "tray.tooltip": "{name} 지내는 중",
    "bubble.hello": "안녕! 나는 {name}, 잘 부탁해!",
    "menu.adopt": "새 친구 입양하기", "menu.create": "우리 아이 만들기", "menu.restyle": "다시 꾸미기",
    "adopt.toCreate": "우리 아이 사진으로 만들기",
    "create.title": "우리 아이 만들기", "create.restyleTitle": "다시 꾸미기",
    "create.photoHint": "사진을 끌어다 놓거나 골라 주세요. 사진 없이 꾸며도 돼요.", "create.choose": "사진 고르기",
    "create.privacy": "사진은 저장하지 않고 이 컴퓨터 밖으로 보내지 않아요.",
    "create.pickHint": "아래 색 칸을 고른 뒤 사진에서 그 부분을 클릭하세요.",
    "create.species": "종", "create.dog": "강아지", "create.cat": "고양이",
    "create.main": "털색", "create.second": "흰 부분", "create.eye": "눈 색", "create.base": "닮은 친구 고르기", "create.colors": "색", "create.reset": "원래 색", "create.keep": "그대로", "create.baseHint": "생김새가 닮은 친구를 고르고, 털색을 우리 아이 색으로 바꿔요.",
    "create.ears": "귀", "create.earsPointy": "선 귀", "create.earsFloppy": "처진 귀", "create.earsCat": "선 귀",
    "create.tail": "꼬리", "create.tailCurl": "말린 꼬리", "create.tailPlume": "복슬 꼬리", "create.tailLong": "긴 꼬리",
    "create.pattern": "무늬", "create.muzzle": "흰 주둥이", "create.belly": "흰 배", "create.socks": "흰 발", "create.brows": "눈썹 점",
    "create.blaze": "이마 줄", "create.stripes": "줄무늬", "create.tuxedo": "턱시도", "create.fluffy": "복슬복슬한 털",
    "create.noSecond": "없음", "create.name": "이름", "create.send": "바탕화면에 보내기", "create.save": "바꾸기", "create.cancel": "취소",
    "adopt.title": "새 친구 입양하기", "adopt.intro": "함께 지낼 친구를 골라 주세요. 트레이 메뉴에서 언제든 바꿀 수 있어요.",
    "adopt.all": "전체", "adopt.dogs": "강아지", "adopt.cats": "고양이", "adopt.random": "랜덤으로 만나기",
    "adopt.name": "이름", "adopt.adopt": "입양하기", "adopt.bring": "다시 데려오기", "adopt.current": "함께 지내는 중",
    "adopt.owned": "우리 집 친구", "adopt.livingWith": "지금 함께"
  },
  en: {
    "bubble.feed": "Yum, tasty!",
    "bubble.pat": "Hehe, I like that",
    "bubble.sleeping": "Zzz... sleeping",
    "bubble.woke": "What a nap!",
    "bubble.unlock": "New move: {move}",
    "bubble.info": "{name}\nFull {full} · Mood {mood}\n{hearts} {bond} {affinity}",
    "bubble.bond": "We're {bond} now!",
    "bond.new": "New friend", "bond.friend": "Friend", "bond.good": "Good friend", "bond.best": "Best friend", "bond.soul": "Soulmates", "bond.family": "Family",
    "move.stretch": "Stretch", "move.roll": "Roll over", "move.chase": "Tail chase",
    "menu.feed": "Feed", "menu.summon": "Call pet", "menu.hide": "Hide for now", "menu.show": "Show again",
    "menu.settings": "Settings", "menu.debugOn": "Turn on diagnostics", "menu.debugOff": "Turn off diagnostics",
    "menu.exportLog": "Export log", "menu.quit": "Quit",
    "settings.title": "Settings", "settings.size": "Size", "settings.size2": "Small (2x)", "settings.size3": "Normal (3x)", "settings.size4": "Large (4x)",
    "settings.startup": "Start automatically with Windows", "settings.language": "Language", "settings.close": "Close",
    "settings.behavior": "Behavior", "settings.perch": "Climb onto open windows", "settings.hideFullscreen": "Hide while a game or video is fullscreen",
    "tray.tooltip": "{name} is hanging out",
    "bubble.hello": "Hi! I'm {name}. Nice to meet you!",
    "menu.adopt": "Adopt a new friend", "menu.create": "Make my pet", "menu.restyle": "Restyle",
    "adopt.toCreate": "Make one from a photo",
    "create.title": "Make my pet", "create.restyleTitle": "Restyle",
    "create.photoHint": "Drop a photo here or choose one. You can also style without a photo.", "create.choose": "Choose photo",
    "create.privacy": "The photo is never saved and never leaves this computer.",
    "create.pickHint": "Pick a color box below, then click that part of the photo.",
    "create.species": "Species", "create.dog": "Dog", "create.cat": "Cat",
    "create.main": "Coat", "create.second": "White parts", "create.eye": "Eyes", "create.base": "Pick a look-alike", "create.colors": "Colors", "create.reset": "Original colors", "create.keep": "Keep", "create.baseHint": "Pick the friend that looks most like your pet, then give it your pet's coat colors.",
    "create.ears": "Ears", "create.earsPointy": "Upright", "create.earsFloppy": "Floppy", "create.earsCat": "Upright",
    "create.tail": "Tail", "create.tailCurl": "Curled", "create.tailPlume": "Fluffy", "create.tailLong": "Long",
    "create.pattern": "Markings", "create.muzzle": "White muzzle", "create.belly": "White belly", "create.socks": "White paws", "create.brows": "Brow dots",
    "create.blaze": "Forehead stripe", "create.stripes": "Stripes", "create.tuxedo": "Tuxedo", "create.fluffy": "Fluffy coat",
    "create.noSecond": "None", "create.name": "Name", "create.send": "Send to desktop", "create.save": "Save", "create.cancel": "Cancel",
    "adopt.title": "Adopt a new friend", "adopt.intro": "Pick a friend to live on your desktop. You can switch any time from the tray menu.",
    "adopt.all": "All", "adopt.dogs": "Dogs", "adopt.cats": "Cats", "adopt.random": "Meet someone at random",
    "adopt.name": "Name", "adopt.adopt": "Adopt", "adopt.bring": "Bring back", "adopt.current": "Living with you",
    "adopt.owned": "Adopted before", "adopt.livingWith": "With you now"
  }
};

function t(key, lang, vars = {}) {
  const table = STRINGS[lang] || STRINGS.en;
  const s = table[key] ?? STRINGS.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

function bubbleText(b, lang) {
  if (b.kind === "unlock") return t("bubble.unlock", lang, { move: t(`move.${b.move}`, lang) });
  if (b.kind === "bond") return t("bubble.bond", lang, { bond: t(`bond.${b.level}`, lang) });
  if (b.kind === "info") {
    const { BOND_LEVELS, bondLevel } = require("../core/affinity.js");
    const lv = bondLevel(b.affinity || 0), filled = Math.min(5, lv);
    return t("bubble.info", lang, { ...b, hearts: "♥".repeat(filled) + "♡".repeat(5 - filled), bond: t(`bond.${BOND_LEVELS[lv].id}`, lang) });
  }
  return t(`bubble.${b.kind}`, lang, b);
}

module.exports = { STRINGS, t, bubbleText };
