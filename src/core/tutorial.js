// 첫 실행 안내: 펫이 말풍선으로 한 가지씩 알려 준다. 해 보면(쓰다듬기, 옮기기, 밥 주기) 다음으로 넘어간다.
// Electron에 의존하지 않는다. say(key)로 말풍선을, done()으로 끝났음을 알린다.
const STEPS = [
  { key: "tip.pat", until: "pat", wait: 5, repeat: 30 },
  { key: "tip.drag", until: "drop", wait: 2, giveUp: 30 },
  { key: "tip.tray", until: "feed", wait: 2, giveUp: 45 },
  { key: "tip.window", wait: 2.5 }
];

function createTutorial({ say, done }) {
  let step = -1, shownAt = null, readyAt = null, finished = false;
  function go(i, now) {
    step = i; shownAt = null;
    if (i >= STEPS.length) { finished = true; done && done(); return; }
    readyAt = now + STEPS[i].wait * 1000;
  }
  return {
    start(now) { if (step < 0 && !finished) go(0, now); },
    event(kind, now) {
      if (finished || step < 0) return;
      const s = STEPS[step];
      if (s.until === kind && shownAt !== null) go(step + 1, now);
    },
    tick(now) {
      if (finished || step < 0) return;
      const s = STEPS[step];
      if (shownAt === null) {
        if (now >= readyAt) { shownAt = now; say(s.key); if (!s.until) go(step + 1, now); }
        return;
      }
      if (s.giveUp && now - shownAt >= s.giveUp * 1000) go(step + 1, now);
      else if (s.repeat && now - shownAt >= s.repeat * 1000) { shownAt = now; say(s.key); }
    },
    get finished() { return finished; },
    get step() { return step; }
  };
}

module.exports = { createTutorial, STEPS };
