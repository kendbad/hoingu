import test from "node:test";
import assert from "node:assert/strict";
import { STORAGE_KEY, createStore, getTitleRank } from "../src/js/core/store.js";

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v))
  };
}

test("createStore loads legacy v1 localStorage payload cleanly and syncs Sets", () => {
  const storage = createMemoryStorage({
    [STORAGE_KEY]: JSON.stringify({
      learnedIds: [1, 2, 2, 99999, -3],
      doneStages: [1, 1, 2],
      score: 120,
      soundOn: false
    })
  });

  const store = createStore(storage);
  assert.deepEqual(store.state.learnedIds, [1, 2]);
  assert.deepEqual(store.state.doneStages, [1, 2]);
  assert.equal(store.state.score, 120);
  assert.equal(store.state.soundOn, false);
  assert.equal(store.learnedSet.has(1), true);
  assert.equal(store.doneStagesSet.has(2), true);
  assert.equal(store.getNextRecommendedStage(), 3);
});

test("markLearned, toggleLearned, toggleStarred, and markStageDone persist cleanly", () => {
  const storage = createMemoryStorage();
  const store = createStore(storage);

  assert.equal(store.markLearned(5), true);
  assert.equal(store.markLearned(5), false);
  assert.equal(store.toggleStarred(5), true);
  assert.equal(store.starredSet.has(5), true);
  assert.equal(store.toggleStarred(5), false);
  assert.equal(store.starredSet.has(5), false);
  assert.equal(store.toggleLearned(5), false);
  assert.equal(store.learnedSet.has(5), false);
  assert.equal(store.markStageDone(1), true);
  assert.equal(store.doneStagesSet.has(1), true);

  const persisted = JSON.parse(storage.getItem(STORAGE_KEY));
  assert.deepEqual(persisted.doneStages, [1]);
  assert.deepEqual(persisted.learnedIds, []);
});

test("getTitleRank returns Vietnamese cultivation tiers", () => {
  assert.equal(getTitleRank(0), "Thư Sinh Não Cá Vàng");
  assert.equal(getTitleRank(80), "Tú Tài Vượt Vũ Môn");
  assert.equal(getTitleRank(400), "Cử Nhân Thông Thái");
  assert.equal(getTitleRank(1200), "Thám Hoa Phản Xạ Nhanh");
  assert.equal(getTitleRank(2500), "Bảng Nhãn Đa Ngôn Ngữ");
  assert.equal(getTitleRank(4000), "Trạng Nguyên Song Ngữ 5.000 Từ");
});
