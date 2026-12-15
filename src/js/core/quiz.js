import { CARDS_PER_STAGE, TOTAL_WORDS, getWord } from "./words.js";

function shuffle(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickFilteredWord(lv = 0, rng = Math.random) {
  if (!lv || lv === 0) {
    return getWord(Math.floor(rng() * TOTAL_WORDS) + 1);
  }
  const minId = (lv - 1) * 834 + 1;
  const maxId = Math.min(TOTAL_WORDS, lv * 834);
  return getWord(Math.floor(rng() * (maxId - minId + 1)) + minId);
}

export function buildOptions(target, count = 3, preferSameLevel = false, rng = Math.random) {
  const opts = [target];
  const usedVi = new Set([target.vi]);
  let attempts = 0;

  while (opts.length < count && attempts < 200) {
    attempts++;
    const cand = preferSameLevel && attempts < 80
      ? pickFilteredWord(target.lv, rng)
      : pickFilteredWord(0, rng);
    if (!usedVi.has(cand.vi)) {
      usedVi.add(cand.vi);
      opts.push(cand);
    }
  }

  return shuffle(opts, rng);
}

export function buildStageQuiz(stageNum, rng = Math.random) {
  const startId = (stageNum - 1) * CARDS_PER_STAGE + 1;
  const maxOffset = Math.min(CARDS_PER_STAGE, TOTAL_WORDS - startId + 1);
  const targetId = startId + Math.floor(rng() * maxOffset);
  const target = getWord(targetId);
  return {
    target,
    options: buildOptions(target, 3, true, rng)
  };
}

export function buildMatchRound(lv = 0, rng = Math.random) {
  const words = [];
  const usedVi = new Set();
  let attempts = 0;

  while (words.length < 4 && attempts < 200) {
    attempts++;
    const w = pickFilteredWord(lv, rng);
    if (!usedVi.has(w.vi)) {
      usedVi.add(w.vi);
      words.push(w);
    }
  }

  const items = [];
  words.forEach((w, i) => {
    items.push({ key: `vi_${i}`, pair: i, type: "vi", text: w.vi, word: w });
    items.push({
      key: `bi_${i}`,
      pair: i,
      type: "bi",
      text: `${w.en} · ${w.zh}`,
      sub: `${w.enBo} · ${w.zhBo}`,
      word: w
    });
  });

  return shuffle(items, rng);
}
