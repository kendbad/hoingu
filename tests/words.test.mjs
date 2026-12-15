import test from "node:test";
import assert from "node:assert/strict";
import {
  BASE_WORDS,
  TOTAL_STAGES,
  TOTAL_WORDS,
  cleanPunctuation,
  getLevelProgress,
  getWord,
  normalizeSearch,
  searchWords
} from "../src/js/core/words.js";
import { CONTEXT_FRAMES } from "../src/js/data/frames.js";
import { LEVELS_META } from "../src/js/data/levels.js";

test("vocabulary corpus has exact 180 base entries and 28 context frames", () => {
  assert.equal(BASE_WORDS.length, 180);
  assert.equal(CONTEXT_FRAMES.length, 28);
  for (let lv = 1; lv <= 6; lv++) {
    assert.equal(BASE_WORDS.filter((w) => w.lv === lv).length, 30);
  }
});

test("all 5,000 generated cards are unique, clean, and free of CJK leaks in Vietnamese text", () => {
  const seenVi = new Set();
  for (let id = 1; id <= TOTAL_WORDS; id++) {
    const w = getWord(id);
    assert.ok(w.vi.length > 0, `Card #${id} vi empty`);
    assert.ok(w.en.length > 0, `Card #${id} en empty`);
    assert.ok(w.zh.length > 0, `Card #${id} zh empty`);
    assert.equal(seenVi.has(w.vi), false, `Duplicate vi at #${id}: ${w.vi}`);
    seenVi.add(w.vi);

    assert.equal(/[\u4e00-\u9fff]/.test(w.vi), false, `CJK leak in vi at #${id}: ${w.vi}`);
    assert.equal(/[\u4e00-\u9fff]/.test(w.tip), false, `CJK leak in tip at #${id}: ${w.tip}`);

    for (const field of ["vi", "en", "zh", "py"]) {
      assert.equal(
        /[!?！？]{2,}/.test(w[field]),
        false,
        `Double punctuation in ${field} at #${id}: ${w[field]}`
      );
    }
  }
  assert.equal(seenVi.size, 5000);
});

test("LEVELS_META partitions stages 1..1250 and cards 1..5000 with zero overlap or gap", () => {
  let prevStageEnd = 0;
  let prevCardEnd = 0;
  let stageSum = 0;

  for (const meta of LEVELS_META) {
    assert.equal(meta.stageStart, prevStageEnd + 1);
    assert.equal(meta.cardStart, prevCardEnd + 1);
    assert.ok(meta.stageEnd >= meta.stageStart);
    assert.ok(meta.cardEnd >= meta.cardStart);
    stageSum += meta.stageEnd - meta.stageStart + 1;
    prevStageEnd = meta.stageEnd;
    prevCardEnd = meta.cardEnd;
  }

  assert.equal(prevStageEnd, TOTAL_STAGES);
  assert.equal(stageSum, TOTAL_STAGES);
  assert.equal(prevCardEnd, TOTAL_WORDS);
});

test("cleanPunctuation normalizes double endings cleanly", () => {
  assert.equal(cleanPunctuation("Xin hỏi: Bao nhiêu tiền??"), "Xin hỏi: Bao nhiêu tiền?");
  assert.equal(cleanPunctuation("Xin hỏi: Đắt quá!?"), "Xin hỏi: Đắt quá?");
  assert.equal(cleanPunctuation("Thật sự Đắt quá!!"), "Thật sự Đắt quá!");
  assert.equal(cleanPunctuation("请问，多少钱？？"), "请问，多少钱？");
});

test("accent-insensitive search finds Vietnamese, Pinyin, and #ID queries", () => {
  assert.equal(normalizeSearch("Xin chào · Đắt quá"), "xin chao · dat qua");

  const viMatches = searchWords({ query: "xin chao" });
  assert.ok(viMatches.some((w) => w.id === 1));

  const pyMatches = searchWords({ query: "ni hao" });
  assert.ok(pyMatches.some((w) => w.id === 1));

  const idMatches = searchWords({ query: "#151" });
  assert.equal(idMatches.length, 1);
  assert.equal(idMatches[0].id, 151);

  const phaPhuMatches = searchWords({ query: "Pha phu tram chu" });
  assert.ok(phaPhuMatches.some((w) => w.vi.includes("Phá phủ trầm chu")));
});

test("getLevelProgress computes exact card and stage completion", () => {
  const learnedSet = new Set([1, 2, 835]);
  const doneStagesSet = new Set([1, 210]);
  const p1 = getLevelProgress(1, learnedSet, doneStagesSet);
  assert.equal(p1.learnedCards, 2);
  assert.equal(p1.totalCards, 834);
  assert.equal(p1.doneStages, 1);
  assert.equal(p1.totalStages, 209);
});
