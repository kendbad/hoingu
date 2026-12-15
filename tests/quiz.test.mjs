import test from "node:test";
import assert from "node:assert/strict";
import { buildMatchRound, buildOptions, buildStageQuiz, pickFilteredWord } from "../src/js/core/quiz.js";
import { getWord } from "../src/js/core/words.js";

function makeRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

test("pickFilteredWord respects HSK level boundaries", () => {
  const rng = makeRng(7);
  for (let lv = 1; lv <= 6; lv++) {
    for (let i = 0; i < 20; i++) {
      const w = pickFilteredWord(lv, rng);
      assert.equal(w.lv, lv);
    }
  }
});

test("buildOptions always returns 3 options with distinct Vietnamese meanings including target", () => {
  const rng = makeRng(99);
  for (const id of [1, 500, 1800, 4999]) {
    const target = getWord(id);
    const opts = buildOptions(target, 3, true, rng);
    assert.equal(opts.length, 3);
    assert.ok(opts.some((o) => o.id === target.id));
    assert.equal(new Set(opts.map((o) => o.vi)).size, 3);
  }
});

test("buildStageQuiz picks target belonging to the requested stage", () => {
  const rng = makeRng(123);
  const q = buildStageQuiz(10, rng);
  assert.ok(q.target.id >= 37 && q.target.id <= 40);
  assert.equal(q.options.length, 3);
});

test("buildMatchRound creates 4 unique pairs (8 shuffled cards)", () => {
  const rng = makeRng(55);
  const items = buildMatchRound(2, rng);
  assert.equal(items.length, 8);
  const viCards = items.filter((i) => i.type === "vi");
  const biCards = items.filter((i) => i.type === "bi");
  assert.equal(viCards.length, 4);
  assert.equal(biCards.length, 4);
  assert.equal(new Set(viCards.map((c) => c.word.vi)).size, 4);
  for (const c of items) {
    assert.equal(c.word.lv, 2);
  }
});
