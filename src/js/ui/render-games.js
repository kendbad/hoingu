import { icons } from "./icons.js";
import { escapeHtml } from "./utils.js";

function renderLevelFilterChips(filterLv, mode) {
  let html = `
    <div class="filter-group">
      <span class="filter-label">Chọn cấp độ:</span>
      <div class="filter-row" role="group" aria-label="Chọn cấp độ HSK">
        <button
          type="button"
          class="chip ${filterLv === 0 ? "is-active" : ""}"
          data-action="game-filter"
          data-mode="${mode}"
          data-lv="0"
        >
          Tất cả 5.000
        </button>
  `;
  for (let lv = 1; lv <= 6; lv++) {
    html += `
      <button
        type="button"
        class="chip ${filterLv === lv ? "is-active" : ""}"
        data-action="game-filter"
        data-mode="${mode}"
        data-lv="${lv}"
      >
        HSK ${lv}
      </button>
    `;
  }
  html += `</div></div>`;
  return html;
}

export function renderMiniQuiz(store, isListen) {
  const { state } = store;
  const t = state.quizTarget;
  const answered = state.quizAnswered !== null;
  const isCorrect = state.quizAnswered === t.id;
  const mode = isListen ? "listen" : "endless";

  const optsHtml = state.quizOptions.map((opt, idx) => {
    let cls = "quiz-opt";
    if (answered) {
      if (opt.id === t.id) cls += " is-correct";
      else if (opt.id === state.quizAnswered) cls += " is-wrong";
    }
    return `
      <button
        type="button"
        id="${mode}-opt-${idx + 1}"
        class="${cls}"
        data-action="answer-mini-quiz"
        data-id="${opt.id}"
        ${answered ? "disabled" : ""}
      >
        <span class="opt-key">${idx + 1}</span>
        <span>${escapeHtml(opt.vi)}</span>
      </button>
    `;
  }).join("");

  return `
    <section class="card">
      <div class="card-meta-bar">
        <span class="tag-pill">${isListen ? "Luyện Tai Nghe Phản Xạ" : "Hỏi Ngu Vô Tận"}</span>
        <span class="pager-label tnum">Thẻ #${t.id} · HSK ${t.lv}</span>
      </div>

      ${renderLevelFilterChips(state.filterLv, mode)}

      <div class="meaning-hero">
        ${isListen ? `
          <h1 class="page-title" style="font-size:21px;margin-bottom:4px;">Bấm nút xanh để nghe, rồi chọn 1 đáp án đúng bên dưới</h1>
          <p class="page-sub" style="margin-bottom:14px;">Có thể bấm nghe lại nhiều lần trước khi chọn</p>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            <button type="button" id="listen-zh-btn" class="btn btn-sage btn-lg" data-action="speak" data-lang="zh-CN" data-rate="0.95" data-text="${escapeHtml(t.zh)}">
              ${icons.speaker()} <span>Nghe Tiếng Trung</span>
            </button>
            <button type="button" id="listen-zh-slow-btn" class="btn" data-action="speak" data-lang="zh-CN" data-rate="0.65" data-text="${escapeHtml(t.zh)}">
              ${icons.turtle()} <span>Nghe chậm</span>
            </button>
            <button type="button" id="listen-en-btn" class="btn" data-action="speak" data-lang="en-US" data-rate="0.95" data-text="${escapeHtml(t.en)}">
              ${icons.speaker()} <span>Nghe Tiếng Anh</span>
            </button>
          </div>
        ` : `
          <div class="meaning-label">Câu này tiếng Việt nghĩa là gì? Bấm chọn 1 đáp án bên dưới:</div>
          <h1 class="quiz-prompt-bilingual" style="margin:6px 0 0;">${escapeHtml(t.en)} · ${escapeHtml(t.zh)}</h1>
          <div class="quiz-prompt-bo">${escapeHtml(t.enBo)} · ${escapeHtml(t.zhBo)}</div>
          <div style="margin-top:12px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn" data-action="speak" data-lang="en-US" data-rate="0.95" data-text="${escapeHtml(t.en)}">
              ${icons.speaker()} <span>Nghe Anh</span>
            </button>
            <button type="button" class="btn" data-action="speak" data-lang="zh-CN" data-rate="0.95" data-text="${escapeHtml(t.zh)}">
              ${icons.speaker()} <span>Nghe Trung</span>
            </button>
          </div>
        `}
      </div>

      <div class="quiz-options">${optsHtml}</div>

      ${answered ? `
        <div class="reveal-box ${isCorrect ? "is-good" : "is-bad"}">
          <strong>${isCorrect ? "✓ ĐÚNG RỒI! (+20 xu)" : "✗ CHƯA ĐÚNG — Xem đáp án bên dưới nhé:"}</strong><br>
          <span><strong>${escapeHtml(t.vi)}</strong>: ${escapeHtml(t.en)} (${escapeHtml(t.enBo)}) — ${escapeHtml(t.zh)} (${escapeHtml(t.zhBo)})</span><br>
          <span style="color:var(--ink-secondary);">Mẹo nhớ: ${escapeHtml(t.tip)}</span>
        </div>
        <div class="study-actions">
          <button type="button" id="next-quiz-btn" class="btn btn-primary btn-lg btn-grow" data-action="next-mini-quiz" data-mode="${mode}">
            <span>Câu tiếp theo</span>
            ${icons.arrowRight()}
          </button>
        </div>
      ` : `<div class="kbd-hint">Phím tắt: 1, 2, 3 chọn đáp án · Enter câu tiếp · A nghe Anh · T nghe Trung</div>`}
    </section>
  `;
}

export function renderMatch(store) {
  const { state } = store;

  if (state.matchTime <= 0) {
    const clearedRounds = Math.max(0, state.matchRound - 1);
    return `
      <section class="card" style="text-align:center;padding:28px 20px;">
        <span class="tag-pill">Hết giờ thử thách</span>
        <h1 class="page-title" style="margin-top:12px;">Vượt qua ${clearedRounds} vòng ghép thẻ</h1>
        <p class="page-sub tnum" style="margin-bottom:20px;">
          Tổng điểm: <strong>${state.score} xu</strong> · Kỷ lục cá nhân: <strong>${state.bestMatchRounds} vòng</strong>
        </p>
        <div class="study-actions" style="justify-content:center;flex-wrap:wrap;">
          <button type="button" id="match-end-home-btn" class="btn btn-lg-secondary" data-action="go-home">
            ${icons.arrowLeft()}
            <span>Về Trang Chủ</span>
          </button>
          <button type="button" id="restart-match-btn" class="btn btn-primary btn-lg" data-action="restart-match">
            ${icons.zap()}
            <span>Chơi lại ván mới 45 giây</span>
          </button>
        </div>
      </section>
    `;
  }

  const pctTime = Math.max(0, Math.min(100, Math.round((state.matchTime / 45) * 100)));
  const urgent = state.matchTime <= 10;

  const cardsHtml = state.matchItems.map((it, idx) => {
    const isSel = state.matchSelected === idx;
    const isDone = state.matchCleared.includes(it.pair);
    const isMismatch = state.matchMismatch.includes(idx);
    let cls = "match-card";
    if (isSel) cls += " is-selected";
    if (isDone) cls += " is-matched";
    if (isMismatch) cls += " is-mismatch";

    return `
      <button
        type="button"
        id="match-card-${idx}"
        class="${cls}"
        data-action="pick-match"
        data-idx="${idx}"
        ${isDone ? "disabled" : ""}
      >
        <span class="match-kind ${it.type === "vi" ? "is-vi" : "is-bi"}">${it.type === "vi" ? "Tiếng Việt" : "Anh · Trung"}</span>
        <span class="match-text">${escapeHtml(it.text)}</span>
        ${it.sub ? `<span class="match-sub">${escapeHtml(it.sub)}</span>` : ""}
      </button>
    `;
  }).join("");

  return `
    <section class="card">
      <div class="match-bar">
        <div>
          <h1 class="page-title" style="font-size:21px;margin:0;">Ghép Thẻ 45 Giây</h1>
          <p class="page-sub tnum" style="margin:2px 0 0;">Vòng ${state.matchRound} · Xong vòng cộng thêm +8 giây</p>
        </div>
        <div id="match-timer" class="match-timer-pill tnum ${urgent ? "is-urgent" : ""}">
          ${icons.clock()}
          <span id="match-timer-val">${state.matchTime}s</span>
        </div>
      </div>

      ${renderLevelFilterChips(state.filterLv, "match")}

      <div class="game-rule-banner">
        Cách chơi: Chạm 1 ô <strong>TIẾNG VIỆT</strong> rồi chạm 1 ô <strong>ANH · TRUNG</strong> có cùng nghĩa!
      </div>

      <div class="progress-track slim" style="margin-bottom:2px;">
        <div id="match-timer-bar" class="progress-fill" style="width:${pctTime}%"></div>
      </div>

      <div class="match-grid">${cardsHtml}</div>
    </section>
  `;
}
