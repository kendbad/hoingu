import { TOTAL_STAGES, getWord } from "./core/words.js";
import { createStore } from "./core/store.js";
import { playTone, speakText } from "./core/audio.js";
import { buildMatchRound, buildOptions, buildStageQuiz, pickFilteredWord } from "./core/quiz.js";
import { renderQuickSwitch, renderTopHeader } from "./ui/render-nav.js";
import { renderHome } from "./ui/render-home.js";
import { renderLevel, renderStage } from "./ui/render-study.js";
import { renderMatch, renderMiniQuiz } from "./ui/render-games.js";
import { renderNotebook, updateNotebookResultsDOM } from "./ui/render-notebook.js";

const store = createStore();
const { state } = store;

let toastTimer = null;

function showToast(message, variant = "default") {
  const region = document.getElementById("toast-region");
  if (!region) return;
  region.textContent = "";
  const el = document.createElement("div");
  el.className = `toast ${variant === "warn" ? "is-warn" : variant === "good" ? "is-good" : ""}`.trim();
  el.textContent = message;
  region.appendChild(el);
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    region.textContent = "";
  }, 2600);
}

function stopMatchTimer() {
  if (state.matchTimerId) {
    clearInterval(state.matchTimerId);
    state.matchTimerId = null;
  }
}

function scrollTop() {
  if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "instant" });
}

function goHome() {
  stopMatchTimer();
  playTone("click", state.soundOn);
  state.view = "home";
  render();
  scrollTop();
}

function openLevel(lv) {
  stopMatchTimer();
  playTone("click", state.soundOn);
  state.view = "level";
  state.selectedLv = lv;
  state.levelPage = 1;
  render();
  scrollTop();
}

function startStage(stageNum) {
  stopMatchTimer();
  const s = Math.max(1, Math.min(TOTAL_STAGES, parseInt(stageNum, 10) || 1));
  playTone("click", state.soundOn);
  state.view = "stage";
  state.stageNum = s;
  state.lastStage = s;
  state.cardIdx = 0;
  state.quizAnswered = null;
  const quiz = buildStageQuiz(s);
  state.quizTarget = quiz.target;
  state.quizOptions = quiz.options;
  store.save();
  render();
  scrollTop();
}

function startMiniQuiz(mode, lv) {
  stopMatchTimer();
  playTone("click", state.soundOn);
  if (typeof lv === "number") state.filterLv = lv;
  state.view = mode;
  state.quizAnswered = null;
  const target = pickFilteredWord(state.filterLv);
  state.quizTarget = target;
  state.quizOptions = buildOptions(target, 3, state.filterLv !== 0);
  render();
  scrollTop();
  if (mode === "listen") {
    setTimeout(() => handleSpeak(target.zh, "zh-CN", 0.92), 180);
  }
}

function startMatch(lv) {
  stopMatchTimer();
  playTone("click", state.soundOn);
  if (typeof lv === "number") state.filterLv = lv;
  state.view = "match";
  state.matchTime = 45;
  state.matchRound = 1;
  state.matchCleared = [];
  state.matchMismatch = [];
  state.matchSelected = null;
  state.matchItems = buildMatchRound(state.filterLv);
  render();
  scrollTop();

  state.matchTimerId = setInterval(() => {
    if (state.view !== "match") {
      stopMatchTimer();
      return;
    }
    state.matchTime--;
    if (state.matchTime <= 0) {
      state.matchTime = 0;
      stopMatchTimer();
      playTone("bad", state.soundOn);
      const clearedRounds = Math.max(0, state.matchRound - 1);
      if (clearedRounds > state.bestMatchRounds) {
        state.bestMatchRounds = clearedRounds;
        store.save();
      }
      render();
      return;
    }
    const valEl = document.getElementById("match-timer-val");
    const pillEl = document.getElementById("match-timer");
    const barEl = document.getElementById("match-timer-bar");
    if (valEl) valEl.textContent = `${state.matchTime}s`;
    if (pillEl) pillEl.classList.toggle("is-urgent", state.matchTime <= 10);
    if (barEl) barEl.style.width = `${Math.min(100, Math.round((state.matchTime / 45) * 100))}%`;
  }, 1000);
}

function openNotebook() {
  stopMatchTimer();
  playTone("click", state.soundOn);
  state.view = "notebook";
  state.nbPage = 1;
  render();
  scrollTop();
}

function handleSpeak(text, lang, rate, btnEl = null) {
  if (btnEl) btnEl.classList.add("is-speaking");
  speakText(text, lang, rate, {
    soundOn: state.soundOn,
    onEnd: () => {
      if (btnEl && btnEl.isConnected) btnEl.classList.remove("is-speaking");
    },
    onUnsupported: () => {
      if (btnEl && btnEl.isConnected) btnEl.classList.remove("is-speaking");
      showToast("Trình duyệt chưa hỗ trợ giọng đọc TTS.", "warn");
    }
  });
}

function nextCard() {
  playTone("click", state.soundOn);
  const startId = (state.stageNum - 1) * 4 + 1;
  if (state.cardIdx < 4) {
    const wId = startId + state.cardIdx;
    if (store.markLearned(wId)) {
      state.score += 10;
      store.save();
    }
    state.cardIdx++;
    render();
  }
}

function prevCard() {
  playTone("click", state.soundOn);
  if (state.cardIdx > 0) {
    state.cardIdx--;
    render();
  }
}

function answerStageQuiz(chosenId) {
  if (state.quizAnswered !== null) return;
  state.quizAnswered = chosenId;
  if (chosenId === state.quizTarget.id) {
    playTone("good", state.soundOn);
    state.score += 30;
    state.combo++;
    store.markLearned(state.quizTarget.id);
    store.markStageDone(state.stageNum);
    store.save();
  } else {
    playTone("bad", state.soundOn);
    state.combo = 0;
  }
  render();
}

function answerMiniQuiz(chosenId) {
  if (state.quizAnswered !== null) return;
  state.quizAnswered = chosenId;
  if (chosenId === state.quizTarget.id) {
    playTone("good", state.soundOn);
    state.score += 20;
    state.combo++;
    store.markLearned(state.quizTarget.id);
    store.save();
  } else {
    playTone("bad", state.soundOn);
    state.combo = 0;
  }
  render();
}

function pickMatchCard(idx) {
  if (state.matchTime <= 0) return;
  const item = state.matchItems[idx];
  if (!item || state.matchCleared.includes(item.pair)) return;

  if (item.type === "bi") handleSpeak(item.word.zh, "zh-CN", 0.95);
  else playTone("click", state.soundOn);

  if (state.matchSelected === null) {
    state.matchSelected = idx;
    render();
    return;
  }
  if (state.matchSelected === idx) {
    state.matchSelected = null;
    render();
    return;
  }

  const prevIdx = state.matchSelected;
  const prev = state.matchItems[prevIdx];
  if (prev.pair === item.pair && prev.type !== item.type) {
    playTone("good", state.soundOn);
    state.matchCleared.push(item.pair);
    state.matchSelected = null;
    state.matchMismatch = [];
    state.score += 15;
    state.combo++;
    store.markLearned(item.word.id);
    store.save();

    if (state.matchCleared.length === 4) {
      playTone("bonus", state.soundOn);
      state.matchTime += 8;
      state.matchRound++;
      if (state.matchRound - 1 > state.bestMatchRounds) {
        state.bestMatchRounds = state.matchRound - 1;
        store.save();
      }
      showToast("Hoàn tất vòng! +8 giây thưởng", "good");
      render();
      setTimeout(() => {
        if (state.view === "match" && state.matchTime > 0) {
          state.matchItems = buildMatchRound(state.filterLv);
          state.matchSelected = null;
          state.matchCleared = [];
          render();
        }
      }, 320);
      return;
    }
    render();
  } else {
    playTone("bad", state.soundOn);
    state.combo = 0;
    state.matchSelected = null;
    state.matchMismatch = [prevIdx, idx];
    render();
    setTimeout(() => {
      state.matchMismatch = [];
      if (state.view === "match") render();
    }, 340);
  }
}

function render() {
  const app = document.getElementById("app");
  if (!app) return;

  let bodyHtml = "";
  if (state.view === "home") bodyHtml = renderHome(store);
  else if (state.view === "level") bodyHtml = renderLevel(store);
  else if (state.view === "stage") bodyHtml = renderStage(store);
  else if (state.view === "endless") bodyHtml = renderMiniQuiz(store, false);
  else if (state.view === "listen") bodyHtml = renderMiniQuiz(store, true);
  else if (state.view === "match") bodyHtml = renderMatch(store);
  else if (state.view === "notebook") bodyHtml = renderNotebook(store);

  app.innerHTML = `
    ${renderTopHeader(state)}
    <main class="page-wrap">
      ${bodyHtml}
      ${renderQuickSwitch(state)}
      <footer class="app-footer">
        Mẹo học não cá vàng: Nghe phát âm chuẩn → đọc to âm bồi tiếng Việt → ghép hình ảnh hài hước trong 3 giây.
      </footer>
    </main>
  `;
}

// Root Event Delegation
const appRoot = document.getElementById("app");

appRoot.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === "go-home") goHome();
  else if (action === "nav") {
    const tab = btn.dataset.tab;
    if (tab === "home") goHome();
    else if (tab === "endless") startMiniQuiz("endless");
    else if (tab === "listen") startMiniQuiz("listen");
    else if (tab === "match") startMatch();
    else if (tab === "notebook") openNotebook();
  } else if (action === "toggle-sound") {
    state.soundOn = !state.soundOn;
    store.save();
    render();
    showToast(state.soundOn ? "Đã bật âm thanh" : "Đã tắt âm thanh");
  } else if (action === "open-level") {
    openLevel(parseInt(btn.dataset.lv, 10));
  } else if (action === "level-page") {
    playTone("click", state.soundOn);
    state.levelPage = parseInt(btn.dataset.page, 10) || 1;
    render();
  } else if (action === "start-stage") {
    startStage(parseInt(btn.dataset.stage, 10));
  } else if (action === "start-random-stage") {
    startStage(Math.floor(Math.random() * TOTAL_STAGES) + 1);
  } else if (action === "next-card") {
    nextCard();
  } else if (action === "prev-card") {
    prevCard();
  } else if (action === "speak") {
    handleSpeak(btn.dataset.text, btn.dataset.lang, parseFloat(btn.dataset.rate) || 0.95, btn);
  } else if (action === "toggle-star") {
    const nowStarred = store.toggleStarred(parseInt(btn.dataset.id, 10));
    playTone("click", state.soundOn);
    showToast(nowStarred ? "Đã lưu thẻ từ" : "Đã bỏ lưu thẻ");
    if (state.view === "notebook") {
      const starredChip = document.querySelector("#nb-status-filters [data-filter='starred']");
      if (starredChip) starredChip.textContent = `Đánh dấu (${state.starredIds.length})`;
      updateNotebookResultsDOM(store);
    } else {
      render();
    }
  } else if (action === "toggle-learned") {
    const nowLearned = store.toggleLearned(parseInt(btn.dataset.id, 10));
    playTone("click", state.soundOn);
    showToast(nowLearned ? "Đã đánh dấu thuộc thẻ" : "Đã chuyển về chưa học");
    if (state.view === "notebook") {
      const learnedChip = document.querySelector("#nb-status-filters [data-filter='learned']");
      if (learnedChip) learnedChip.textContent = `Đã thuộc (${state.learnedIds.length})`;
      updateNotebookResultsDOM(store);
    } else {
      render();
    }
  } else if (action === "answer-stage-quiz") {
    answerStageQuiz(parseInt(btn.dataset.id, 10));
  } else if (action === "answer-mini-quiz") {
    answerMiniQuiz(parseInt(btn.dataset.id, 10));
  } else if (action === "next-mini-quiz") {
    startMiniQuiz(btn.dataset.mode);
  } else if (action === "game-filter") {
    const lv = parseInt(btn.dataset.lv, 10) || 0;
    const mode = btn.dataset.mode;
    if (mode === "match") startMatch(lv);
    else startMiniQuiz(mode, lv);
  } else if (action === "pick-match") {
    pickMatchCard(parseInt(btn.dataset.idx, 10));
  } else if (action === "restart-match") {
    startMatch();
  } else if (action === "nb-lv") {
    playTone("click", state.soundOn);
    state.nbLv = parseInt(btn.dataset.lv, 10) || 0;
    state.nbPage = 1;
    btn.closest("#nb-lv-filters")?.querySelectorAll(".chip").forEach((c) => {
      c.classList.toggle("is-active", parseInt(c.dataset.lv, 10) === state.nbLv);
    });
    updateNotebookResultsDOM(store);
  } else if (action === "nb-filter") {
    playTone("click", state.soundOn);
    state.nbFilter = btn.dataset.filter || "all";
    state.nbPage = 1;
    btn.closest("#nb-status-filters")?.querySelectorAll(".chip").forEach((c) => {
      c.classList.toggle("is-active", c.dataset.filter === state.nbFilter);
    });
    updateNotebookResultsDOM(store);
  } else if (action === "nb-page") {
    playTone("click", state.soundOn);
    state.nbPage = parseInt(btn.dataset.page, 10) || 1;
    updateNotebookResultsDOM(store);
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (action === "nb-clear") {
    playTone("click", state.soundOn);
    state.nbQuery = "";
    state.nbPage = 1;
    const input = document.getElementById("nb-search-input");
    if (input) {
      input.value = "";
      input.focus();
    }
    btn.hidden = true;
    updateNotebookResultsDOM(store);
  }
});

appRoot.addEventListener("input", (e) => {
  if (e.target && e.target.id === "nb-search-input") {
    state.nbQuery = e.target.value;
    state.nbPage = 1;
    const clearBtn = document.getElementById("nb-clear-btn");
    if (clearBtn) clearBtn.hidden = state.nbQuery.length === 0;
    updateNotebookResultsDOM(store);
  }
});

appRoot.addEventListener("submit", (e) => {
  const form = e.target.closest("[data-action='jump-stage-form']");
  if (!form) return;
  e.preventDefault();
  const input = form.querySelector("input");
  const val = parseInt(input?.value, 10);
  if (val >= 1 && val <= TOTAL_STAGES) {
    startStage(val);
  } else {
    showToast("Vui lòng nhập số ải từ 1 đến 1250.", "warn");
    input?.focus();
  }
});

document.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

  if (state.view === "stage" && state.cardIdx < 4) {
    const w = getWord((state.stageNum - 1) * 4 + 1 + state.cardIdx);
    if (e.key === "ArrowRight") {
      e.preventDefault();
      nextCard();
    } else if (e.key === "ArrowLeft" && state.cardIdx > 0) {
      e.preventDefault();
      prevCard();
    } else if (e.key.toLowerCase() === "a") {
      handleSpeak(w.en, "en-US", 0.95);
    } else if (e.key.toLowerCase() === "t") {
      handleSpeak(w.zh, "zh-CN", 0.95);
    }
  } else if (
    (state.view === "stage" && state.cardIdx === 4) ||
    state.view === "endless" ||
    state.view === "listen"
  ) {
    const t = state.quizTarget;
    if (!t) return;
    if (["1", "2", "3"].includes(e.key) && state.quizAnswered === null) {
      const idx = parseInt(e.key, 10) - 1;
      const opt = state.quizOptions[idx];
      if (opt) {
        if (state.view === "stage") answerStageQuiz(opt.id);
        else answerMiniQuiz(opt.id);
      }
    } else if (e.key === "Enter" && state.quizAnswered !== null) {
      if (state.view === "endless" || state.view === "listen") {
        startMiniQuiz(state.view);
      } else if (state.view === "stage" && state.stageNum < TOTAL_STAGES) {
        startStage(state.stageNum + 1);
      }
    } else if (e.key.toLowerCase() === "a") {
      handleSpeak(t.en, "en-US", 0.95);
    } else if (e.key.toLowerCase() === "t") {
      handleSpeak(t.zh, "zh-CN", 0.95);
    }
  }
});

render();
