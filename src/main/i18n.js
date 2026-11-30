// 화면 문구 (한국어, 영어)
const STRINGS = {
  ko: {
    "bubble.feed": "냠냠, 맛있어!",
    "bubble.pat": "헤헤, 좋아요",
    "bubble.sleeping": "쿨쿨... 자는 중이에요",
    "bubble.woke": "잘 잤다!",
    "bubble.unlock": "새 동작: {move}",
    "bubble.info": "{name}\n배부름 {full} · 기분 {mood}\n친밀도 {affinity}",
    "move.stretch": "기지개", "move.roll": "뒹굴기", "move.chase": "꼬리 잡기",
    "menu.feed": "밥 주기", "menu.summon": "펫 불러오기", "menu.hide": "잠시 숨기기", "menu.show": "다시 보이기",
    "menu.settings": "설정", "menu.debugOn": "진단 모드 켜기", "menu.debugOff": "진단 모드 끄기",
    "menu.exportLog": "로그 내보내기", "menu.quit": "종료",
    "settings.title": "설정", "settings.size": "크기", "settings.size2": "작게 (2배)", "settings.size3": "보통 (3배)", "settings.size4": "크게 (4배)",
    "settings.startup": "Windows를 켤 때 자동으로 실행", "settings.language": "언어", "settings.close": "닫기",
    "settings.behavior": "행동", "settings.perch": "열린 창 위에 올라가기", "settings.hideFullscreen": "게임·영상을 전체 화면으로 볼 때 숨기기",
    "tray.tooltip": "{name} 지내는 중",
    "bubble.hello": "안녕! 나는 {name}, 잘 부탁해!",
    "menu.adopt": "새 친구 입양하기",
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
    "bubble.info": "{name}\nFull {full} · Mood {mood}\nBond {affinity}",
    "move.stretch": "Stretch", "move.roll": "Roll over", "move.chase": "Tail chase",
    "menu.feed": "Feed", "menu.summon": "Call pet", "menu.hide": "Hide for now", "menu.show": "Show again",
    "menu.settings": "Settings", "menu.debugOn": "Turn on diagnostics", "menu.debugOff": "Turn off diagnostics",
    "menu.exportLog": "Export log", "menu.quit": "Quit",
    "settings.title": "Settings", "settings.size": "Size", "settings.size2": "Small (2x)", "settings.size3": "Normal (3x)", "settings.size4": "Large (4x)",
    "settings.startup": "Start automatically with Windows", "settings.language": "Language", "settings.close": "Close",
    "settings.behavior": "Behavior", "settings.perch": "Climb onto open windows", "settings.hideFullscreen": "Hide while a game or video is fullscreen",
    "tray.tooltip": "{name} is hanging out",
    "bubble.hello": "Hi! I'm {name}. Nice to meet you!",
    "menu.adopt": "Adopt a new friend",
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
  return t(`bubble.${b.kind}`, lang, b);
}

module.exports = { STRINGS, t, bubbleText };
