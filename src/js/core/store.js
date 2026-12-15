import { TOTAL_STAGES, TOTAL_WORDS } from "./words.js";

export const STORAGE_KEY = "hoingu_cotrang_5000_v1";

function sanitizeIdList(arr, maxVal) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of arr) {
    const n = Math.trunc(Number(raw));
    if (n >= 1 && n <= maxVal && !seen.has(n)) {
      seen.add(n);
      out.push(n);
    }
  }
  return out;
}

export function getTitleRank(learnedCount) {
  if (learnedCount >= 4000) return "Trạng Nguyên Song Ngữ 5.000 Từ";
  if (learnedCount >= 2500) return "Bảng Nhãn Đa Ngôn Ngữ";
  if (learnedCount >= 1200) return "Thám Hoa Phản Xạ Nhanh";
  if (learnedCount >= 400) return "Cử Nhân Thông Thái";
  if (learnedCount >= 80) return "Tú Tài Vượt Vũ Môn";
  return "Thư Sinh Não Cá Vàng";
}

export function createStore(storage = null) {
  const memFallback = {
    getItem: () => null,
    setItem: () => {}
  };
  const safeStorage = storage || (typeof globalThis !== "undefined" && globalThis.localStorage ? globalThis.localStorage : memFallback);

  const state = {
    view: "home", // home | level | stage | endless | listen | match | notebook
    soundOn: true,
    learnedIds: [],
    doneStages: [],
    starredIds: [],
    score: 0,
    combo: 0,
    lastStage: 1,
    bestMatchRounds: 0,
    selectedLv: 1,
    levelPage: 1,
    stageNum: 1,
    cardIdx: 0, // 0..3 flashcards, 4 stage quiz
    quizAnswered: null,
    quizOptions: [],
    quizTarget: null,
    filterLv: 0,
    matchTime: 45,
    matchTimerId: null,
    matchItems: [],
    matchSelected: null,
    matchMismatch: [],
    matchCleared: [],
    matchRound: 1,
    nbQuery: "",
    nbLv: 0,
    nbFilter: "all", // all | learned | unlearned | starred
    nbPage: 1
  };

  const learnedSet = new Set();
  const doneStagesSet = new Set();
  const starredSet = new Set();

  function syncSets() {
    learnedSet.clear();
    for (const id of state.learnedIds) learnedSet.add(id);
    doneStagesSet.clear();
    for (const s of state.doneStages) doneStagesSet.add(s);
    starredSet.clear();
    for (const id of state.starredIds) starredSet.add(id);
  }

  function load() {
    try {
      const raw = safeStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;
      state.learnedIds = sanitizeIdList(saved.learnedIds, TOTAL_WORDS);
      state.doneStages = sanitizeIdList(saved.doneStages, TOTAL_STAGES);
      state.starredIds = sanitizeIdList(saved.starredIds, TOTAL_WORDS);
      if (typeof saved.score === "number" && Number.isFinite(saved.score) && saved.score >= 0) {
        state.score = Math.trunc(saved.score);
      }
      if (typeof saved.soundOn === "boolean") state.soundOn = saved.soundOn;
      if (typeof saved.lastStage === "number" && saved.lastStage >= 1 && saved.lastStage <= TOTAL_STAGES) {
        state.lastStage = Math.trunc(saved.lastStage);
      }
      if (typeof saved.bestMatchRounds === "number" && saved.bestMatchRounds >= 0) {
        state.bestMatchRounds = Math.trunc(saved.bestMatchRounds);
      }
      syncSets();
    } catch {
      // Ignore corrupted localStorage cleanly
    }
  }

  function save() {
    try {
      safeStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          learnedIds: state.learnedIds,
          doneStages: state.doneStages,
          starredIds: state.starredIds,
          score: state.score,
          soundOn: state.soundOn,
          lastStage: state.lastStage,
          bestMatchRounds: state.bestMatchRounds
        })
      );
    } catch {
      // Ignore quota / privacy mode storage errors
    }
  }

  function markLearned(id) {
    const safeId = Math.trunc(Number(id));
    if (safeId < 1 || safeId > TOTAL_WORDS || learnedSet.has(safeId)) return false;
    learnedSet.add(safeId);
    state.learnedIds.push(safeId);
    save();
    return true;
  }

  function toggleLearned(id) {
    const safeId = Math.trunc(Number(id));
    if (safeId < 1 || safeId > TOTAL_WORDS) return false;
    if (learnedSet.has(safeId)) {
      learnedSet.delete(safeId);
      state.learnedIds = state.learnedIds.filter((item) => item !== safeId);
      save();
      return false;
    }
    learnedSet.add(safeId);
    state.learnedIds.push(safeId);
    save();
    return true;
  }

  function markStageDone(stageNum) {
    const s = Math.trunc(Number(stageNum));
    if (s < 1 || s > TOTAL_STAGES || doneStagesSet.has(s)) return false;
    doneStagesSet.add(s);
    state.doneStages.push(s);
    save();
    return true;
  }

  function toggleStarred(id) {
    const safeId = Math.trunc(Number(id));
    if (safeId < 1 || safeId > TOTAL_WORDS) return false;
    if (starredSet.has(safeId)) {
      starredSet.delete(safeId);
      state.starredIds = state.starredIds.filter((item) => item !== safeId);
      save();
      return false;
    }
    starredSet.add(safeId);
    state.starredIds.push(safeId);
    save();
    return true;
  }

  function getNextRecommendedStage() {
    if (state.lastStage >= 1 && state.lastStage <= TOTAL_STAGES && !doneStagesSet.has(state.lastStage)) {
      return state.lastStage;
    }
    for (let s = 1; s <= TOTAL_STAGES; s++) {
      if (!doneStagesSet.has(s)) return s;
    }
    return 1;
  }

  load();

  return {
    state,
    learnedSet,
    doneStagesSet,
    starredSet,
    load,
    save,
    markLearned,
    toggleLearned,
    markStageDone,
    toggleStarred,
    getNextRecommendedStage
  };
}
