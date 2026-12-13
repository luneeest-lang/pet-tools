// 화면 문구 (한국어, 영어)
const STRINGS = {
  ko: {
    "menu.about": "정보", "about.body": "버전 {version}\n\n바탕화면에서 함께 사는 도트 강아지·고양이.\n사진은 저장하거나 보내지 않아요.",
    "tip.pat": "안녕! 나를 클릭해서\n쓰다듬어 줄래?", "tip.drag": "꾹 누른 채 끌면\n나를 옮길 수 있어요", "tip.tray": "배고프면 오른쪽 아래\n트레이 아이콘에서\n밥을 줘요", "tip.window": "가끔 열린 창 위로\n뛰어올라 놀아요!",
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
    "menu.about": "About", "about.body": "Version {version}\n\nPixel puppies and kittens that live on your desktop.\nPhotos are never saved or sent anywhere.",
    "tip.pat": "Hi! Click me\nto give me a pat!", "tip.drag": "Hold and drag\nto move me around", "tip.tray": "Hungry? Feed me from\nthe tray icon at the\nbottom right", "tip.window": "Sometimes I'll hop\nonto your windows!",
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
  },
  ja: {
    "menu.about": "情報", "about.body": "バージョン {version}\n\nデスクトップで一緒に暮らすドットのいぬ・ねこ。\n写真は保存も送信もしません。",
    "tip.pat": "こんにちは！クリックして\nなでてくれる？", "tip.drag": "押したままドラッグで\n動かせるよ", "tip.tray": "おなかがすいたら\n右下のトレイから\nごはんをね", "tip.window": "ときどき開いた\nウィンドウに乗るよ！",
    "bubble.feed": "もぐもぐ、おいしい！",
    "bubble.pat": "えへへ、うれしい",
    "bubble.sleeping": "すやすや…おやすみ中",
    "bubble.woke": "よく寝た！",
    "bubble.unlock": "新しい動き：{move}",
    "bubble.info": "{name}\nおなか {full} · きぶん {mood}\n{hearts} {bond} {affinity}",
    "bubble.bond": "これからは{bond}だね！",
    "bond.new": "はじめまして", "bond.friend": "ともだち", "bond.good": "なかよし", "bond.best": "親友", "bond.soul": "ソウルメイト", "bond.family": "家族",
    "move.stretch": "のび", "move.roll": "ごろごろ", "move.chase": "しっぽ追い",
    "menu.feed": "ごはんをあげる", "menu.summon": "ペットを呼ぶ", "menu.hide": "しばらく隠す", "menu.show": "また表示する",
    "menu.settings": "設定", "menu.debugOn": "診断モードをオン", "menu.debugOff": "診断モードをオフ",
    "menu.exportLog": "ログを書き出す", "menu.quit": "終了",
    "settings.title": "設定", "settings.size": "大きさ", "settings.size2": "小さい (2倍)", "settings.size3": "ふつう (3倍)", "settings.size4": "大きい (4倍)",
    "settings.startup": "Windows の起動時に自動で開く", "settings.language": "言語", "settings.close": "閉じる",
    "settings.behavior": "動き", "settings.perch": "開いているウィンドウに乗る", "settings.hideFullscreen": "ゲームや動画の全画面中は隠す",
    "tray.tooltip": "{name}はのんびり中",
    "bubble.hello": "はじめまして！{name}だよ、よろしくね！",
    "menu.adopt": "新しい友だちを迎える", "menu.create": "うちの子をつくる", "menu.restyle": "見た目を変える",
    "adopt.toCreate": "写真からつくる",
    "create.title": "うちの子をつくる", "create.restyleTitle": "見た目を変える",
    "create.photoHint": "写真をドロップするか選んでください。写真なしでもつくれます。", "create.choose": "写真を選ぶ",
    "create.privacy": "写真は保存せず、このパソコンの外にも送りません。",
    "create.pickHint": "下の色の枠を選んでから、写真のその部分をクリックしてください。",
    "create.species": "種類", "create.dog": "いぬ", "create.cat": "ねこ",
    "create.main": "毛の色", "create.second": "白い部分", "create.eye": "目の色", "create.base": "似ている子を選ぶ", "create.colors": "色", "create.reset": "元の色", "create.keep": "そのまま", "create.baseHint": "うちの子に似ている子を選んで、毛の色をうちの子の色にします。",
    "create.ears": "耳", "create.earsPointy": "立ち耳", "create.earsFloppy": "たれ耳", "create.earsCat": "立ち耳",
    "create.tail": "しっぽ", "create.tailCurl": "巻き尾", "create.tailPlume": "ふさふさ", "create.tailLong": "長い",
    "create.pattern": "模様", "create.muzzle": "白い口元", "create.belly": "白いおなか", "create.socks": "白い足", "create.brows": "まろ眉",
    "create.blaze": "おでこの線", "create.stripes": "しま模様", "create.tuxedo": "タキシード", "create.fluffy": "ふわふわの毛",
    "create.noSecond": "なし", "create.name": "名前", "create.send": "デスクトップに送る", "create.save": "保存", "create.cancel": "キャンセル",
    "adopt.title": "新しい友だちを迎える", "adopt.intro": "デスクトップで一緒に暮らす子を選んでください。トレイメニューからいつでも変えられます。",
    "adopt.all": "すべて", "adopt.dogs": "いぬ", "adopt.cats": "ねこ", "adopt.random": "ランダムに出会う",
    "adopt.name": "名前", "adopt.adopt": "迎える", "adopt.bring": "また迎える", "adopt.current": "一緒に暮らし中",
    "adopt.owned": "前に迎えた子", "adopt.livingWith": "いま一緒"
  },
  zh: {
    "menu.about": "关于", "about.body": "版本 {version}\n\n住在桌面上的像素狗狗和猫咪。\n照片不会被保存或发送。",
    "tip.pat": "你好！点击我\n摸摸我吧！", "tip.drag": "按住拖动\n就能把我移走", "tip.tray": "饿了就从右下角\n托盘图标\n喂我吧", "tip.window": "我有时会跳到\n打开的窗口上玩！",
    "bubble.feed": "嗷呜，好好吃！",
    "bubble.pat": "嘿嘿，好舒服",
    "bubble.sleeping": "呼呼……正在睡觉",
    "bubble.woke": "睡得好香！",
    "bubble.unlock": "新动作：{move}",
    "bubble.info": "{name}\n饱腹 {full} · 心情 {mood}\n{hearts} {bond} {affinity}",
    "bubble.bond": "我们现在是{bond}啦！",
    "bond.new": "新朋友", "bond.friend": "朋友", "bond.good": "好朋友", "bond.best": "死党", "bond.soul": "灵魂伴侣", "bond.family": "家人",
    "move.stretch": "伸懒腰", "move.roll": "打滚", "move.chase": "追尾巴",
    "menu.feed": "喂饭", "menu.summon": "叫宠物过来", "menu.hide": "暂时隐藏", "menu.show": "重新显示",
    "menu.settings": "设置", "menu.debugOn": "开启诊断模式", "menu.debugOff": "关闭诊断模式",
    "menu.exportLog": "导出日志", "menu.quit": "退出",
    "settings.title": "设置", "settings.size": "大小", "settings.size2": "小 (2倍)", "settings.size3": "普通 (3倍)", "settings.size4": "大 (4倍)",
    "settings.startup": "开机时自动启动", "settings.language": "语言", "settings.close": "关闭",
    "settings.behavior": "行为", "settings.perch": "爬到打开的窗口上", "settings.hideFullscreen": "全屏玩游戏或看视频时隐藏",
    "tray.tooltip": "{name}正在玩耍",
    "bubble.hello": "你好！我是{name}，请多关照！",
    "menu.adopt": "领养新朋友", "menu.create": "制作我家宝贝", "menu.restyle": "重新打扮",
    "adopt.toCreate": "用照片制作",
    "create.title": "制作我家宝贝", "create.restyleTitle": "重新打扮",
    "create.photoHint": "把照片拖到这里或选择照片。不用照片也可以打扮。", "create.choose": "选择照片",
    "create.privacy": "照片不会被保存，也不会离开这台电脑。",
    "create.pickHint": "先选下面的颜色框，再点击照片里对应的部位。",
    "create.species": "种类", "create.dog": "狗狗", "create.cat": "猫咪",
    "create.main": "毛色", "create.second": "白色部分", "create.eye": "眼睛颜色", "create.base": "选一个长得像的", "create.colors": "颜色", "create.reset": "原来的颜色", "create.keep": "不变", "create.baseHint": "选一个和你家宝贝长得像的朋友，再换成宝贝的毛色。",
    "create.ears": "耳朵", "create.earsPointy": "立耳", "create.earsFloppy": "垂耳", "create.earsCat": "立耳",
    "create.tail": "尾巴", "create.tailCurl": "卷尾", "create.tailPlume": "蓬松尾", "create.tailLong": "长尾",
    "create.pattern": "花纹", "create.muzzle": "白嘴巴", "create.belly": "白肚子", "create.socks": "白爪子", "create.brows": "眉点",
    "create.blaze": "额头白线", "create.stripes": "条纹", "create.tuxedo": "燕尾服", "create.fluffy": "毛茸茸",
    "create.noSecond": "无", "create.name": "名字", "create.send": "送到桌面", "create.save": "保存", "create.cancel": "取消",
    "adopt.title": "领养新朋友", "adopt.intro": "选一个在桌面上一起生活的朋友。随时可以在托盘菜单里更换。",
    "adopt.all": "全部", "adopt.dogs": "狗狗", "adopt.cats": "猫咪", "adopt.random": "随机相遇",
    "adopt.name": "名字", "adopt.adopt": "领养", "adopt.bring": "接回来", "adopt.current": "正在一起生活",
    "adopt.owned": "以前领养过", "adopt.livingWith": "现在在一起"
  }
};

const LANGS = ["ko", "en", "ja", "zh"];
// Windows 언어(예: "ko", "ja-JP", "zh-CN", "zh-TW")에서 앱 언어 고르기. 번체 중국어도 우선 간체로 보여 준다.
function langFromLocale(locale = "") {
  const l = String(locale).toLowerCase();
  for (const k of ["ko", "ja", "zh"]) if (l.startsWith(k)) return k;
  return "en";
}

function t(key, lang, vars = {}) {
  const table = STRINGS[lang] || STRINGS.en;
  const s = table[key] ?? STRINGS.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

function bubbleText(b, lang) {
  if (b.kind === "unlock") return t("bubble.unlock", lang, { move: t(`move.${b.move}`, lang) });
  if (b.kind === "tip") return t(b.key, lang);
  if (b.kind === "bond") return t("bubble.bond", lang, { bond: t(`bond.${b.level}`, lang) });
  if (b.kind === "info") {
    const { BOND_LEVELS, bondLevel } = require("../core/affinity.js");
    const lv = bondLevel(b.affinity || 0), filled = Math.min(5, lv);
    return t("bubble.info", lang, { ...b, hearts: "♥".repeat(filled) + "♡".repeat(5 - filled), bond: t(`bond.${BOND_LEVELS[lv].id}`, lang) });
  }
  return t(`bubble.${b.kind}`, lang, b);
}

module.exports = { STRINGS, LANGS, langFromLocale, t, bubbleText };
