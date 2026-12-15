import { WORDS_HSK1 } from "../data/words-hsk1.js";
import { WORDS_HSK2 } from "../data/words-hsk2.js";
import { WORDS_HSK3 } from "../data/words-hsk3.js";
import { WORDS_HSK4 } from "../data/words-hsk4.js";
import { WORDS_HSK5 } from "../data/words-hsk5.js";
import { WORDS_HSK6 } from "../data/words-hsk6.js";
import { CONTEXT_FRAMES } from "../data/frames.js";
import { LEVELS_META } from "../data/levels.js";

export const TOTAL_WORDS = 5000;
export const TOTAL_STAGES = 1250;
export const CARDS_PER_STAGE = 4;

export const BASE_WORDS = [
  ...WORDS_HSK1,
  ...WORDS_HSK2,
  ...WORDS_HSK3,
  ...WORDS_HSK4,
  ...WORDS_HSK5,
  ...WORDS_HSK6
];

export function cleanPunctuation(text) {
  return String(text || "")
    .trim()
    .replace(/[!?！？]+([!?！？])$/, "$1");
}

export function getWord(id) {
  const safeId = Math.max(1, Math.min(TOTAL_WORDS, Math.trunc(Number(id) || 1)));
  const idx = safeId - 1;
  const lv = Math.min(6, Math.floor(idx / 834) + 1);
  const localIdx = idx % 834;
  const baseOffset = (lv - 1) * 30;
  const wIdx = localIdx % 30;
  const fIdx = Math.floor(localIdx / 30) % CONTEXT_FRAMES.length;

  const b = BASE_WORDS[baseOffset + wIdx];
  const f = CONTEXT_FRAMES[fIdx];

  return {
    id: safeId,
    lv,
    stageNum: Math.floor(idx / CARDS_PER_STAGE) + 1,
    topic: b.topic,
    vi: cleanPunctuation(f.viP + b.vi + f.viS),
    en: cleanPunctuation(f.enP + b.en + f.enS),
    ipa: b.ipa,
    enBo: cleanPunctuation(f.enBoP + b.enBo + f.enBoS),
    zh: cleanPunctuation(f.zhP + b.zh + f.zhS),
    py: cleanPunctuation(f.pyP + b.py + f.pyS),
    zhBo: cleanPunctuation(f.zhBoP + b.zhBo + f.zhBoS),
    tip: b.tip
  };
}

export function normalizeSearch(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchWords({
  query = "",
  lv = 0,
  filter = "all",
  learnedSet = new Set(),
  starredSet = new Set()
} = {}) {
  const rawQ = String(query || "").trim().toLowerCase();
  const exactIdMatch = rawQ.match(/^#(\d+)$/);
  const exactId = exactIdMatch ? Number(exactIdMatch[1]) : null;
  const normQ = normalizeSearch(query);
  const matched = [];

  for (let id = 1; id <= TOTAL_WORDS; id++) {
    if (exactId !== null && id !== exactId) continue;
    const w = getWord(id);
    if (lv !== 0 && w.lv !== lv) continue;

    const isLearned = learnedSet.has(id);
    const isStarred = starredSet.has(id);
    if (filter === "learned" && !isLearned) continue;
    if (filter === "unlearned" && isLearned) continue;
    if (filter === "starred" && !isStarred) continue;

    if (rawQ && exactId === null) {
      const rawHay = `#${id} ${w.vi} ${w.en} ${w.enBo} ${w.zh} ${w.py} ${w.zhBo} ${w.topic}`.toLowerCase();
      if (!rawHay.includes(rawQ)) {
        const normHay = normalizeSearch(
          `${id} ${w.vi} ${w.en} ${w.enBo} ${w.py} ${w.zhBo} ${w.topic}`
        );
        if (!normQ || !normHay.includes(normQ)) continue;
      }
    }

    matched.push(w);
  }

  return matched;
}

export function getLevelProgress(lv, learnedSet = new Set(), doneStagesSet = new Set()) {
  const meta = LEVELS_META.find((item) => item.lv === lv);
  if (!meta) {
    return { learnedCards: 0, totalCards: 0, doneStages: 0, totalStages: 0, pct: 0 };
  }
  let learnedCards = 0;
  for (let id = meta.cardStart; id <= meta.cardEnd; id++) {
    if (learnedSet.has(id)) learnedCards++;
  }
  let doneStages = 0;
  for (let s = meta.stageStart; s <= meta.stageEnd; s++) {
    if (doneStagesSet.has(s)) doneStages++;
  }
  const totalCards = meta.cardEnd - meta.cardStart + 1;
  const totalStages = meta.stageEnd - meta.stageStart + 1;
  const pct = totalCards > 0 ? Math.round((learnedCards / totalCards) * 1000) / 10 : 0;

  return { learnedCards, totalCards, doneStages, totalStages, pct };
}
