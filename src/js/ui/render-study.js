import { getLevelMeta } from "../data/levels.js";
import { CARDS_PER_STAGE, TOTAL_STAGES, getLevelProgress, getWord } from "../core/words.js";
import { icons } from "./icons.js";
import { escapeHtml } from "./utils.js";

export function renderLevel(store) {
  const { state, learnedSet, doneStagesSet } = store;
  const meta = getLevelMeta(state.selectedLv);
  const prog = getLevelProgress(meta.lv, learnedSet, doneStagesSet);
  const totalStages = meta.stageEnd - meta.stageStart + 1;
  const perPage = 20;
  const totalPages = Math.max(1, Math.ceil(totalStages / perPage));
  const page = Math.max(1, Math.min(totalPages, state.levelPage));
  const startIdx = (page - 1) * perPage;
  const endIdx = Math.min(totalStages, startIdx + perPage);

  let tilesHtml = "";
  for (let i = startIdx; i < endIdx; i++) {
    const sNum = meta.stageStart + i;
    const firstWord = getWord((sNum - 1) * CARDS_PER_STAGE + 1);
    const isDone = doneStagesSet.has(sNum);
    tilesHtml += `
      <button
        type="button"
        id="stage-tile-${sNum}"
        class="stage-tile ${isDone ? "is-done" : ""}"
        data-action="start-stage"
        data-stage="${sNum}"
      >
        <div class="stage-tile-top tnum">
          <span>Ải #${sNum}</span>
          <span>${isDone ? `${icons.check()} Đã qua` : "4 thẻ"}</span>
        </div>
        <div class="stage-tile-vi">${escapeHtml(firstWord.vi)}</div>
      </button>
    `;
  }

  return `
    <div class="crumb-row">
      <button type="button" id="back-home-btn" class="btn btn-sm" data-action="go-home">
        ${icons.arrowLeft()}
        <span>Tất cả cấp độ</span>
      </button>
      <span class="tag-pill tnum">${escapeHtml(meta.tag)} · ${prog.doneStages}/${prog.totalStages} ải</span>
    </div>

    <section class="card">
      <p class="eyebrow">Cấp độ ${meta.lv} / 6</p>
      <h1 class="page-title">${escapeHtml(meta.name)}</h1>
      <p class="page-sub">${escapeHtml(meta.desc)} (Thẻ #${meta.cardStart} – #${meta.cardEnd})</p>

      <div class="stage-grid">${tilesHtml}</div>

      <div class="pager-row">
        <button
          type="button"
          id="level-prev-page"
          class="btn btn-sm"
          data-action="level-page"
          data-page="${page - 1}"
          ${page <= 1 ? "disabled" : ""}
        >
          ${icons.arrowLeft()}
          <span>Trang trước</span>
        </button>
        <span class="pager-label tnum">Trang ${page} / ${totalPages}</span>
        <button
          type="button"
          id="level-next-page"
          class="btn btn-sm"
          data-action="level-page"
          data-page="${page + 1}"
          ${page >= totalPages ? "disabled" : ""}
        >
          <span>Trang sau</span>
          ${icons.arrowRight()}
        </button>
      </div>
    </section>
  `;
}

function renderStepDots(cardIdx) {
  let dots = "";
  for (let i = 0; i < 5; i++) {
    let cls = "step-dot";
    if (i < cardIdx) cls += " is-done";
    else if (i === cardIdx) cls += " is-current";
    dots += `<span class="${cls}" aria-hidden="true"></span>`;
  }
  return `<div class="step-dots" title="Tiến độ trong ải">${dots}</div>`;
}

export function renderStage(store) {
  const { state, learnedSet, starredSet } = store;
  const startId = (state.stageNum - 1) * CARDS_PER_STAGE + 1;

  if (state.cardIdx < CARDS_PER_STAGE) {
    const w = getWord(startId + state.cardIdx);
    const isStarred = starredSet.has(w.id);
    const isLearned = learnedSet.has(w.id);

    return `
      <div class="crumb-row">
        <button type="button" id="stage-to-level-btn" class="btn btn-sm" data-action="open-level" data-lv="${w.lv}">
          ${icons.arrowLeft()}
          <span>HSK ${w.lv} · Danh sách ải</span>
        </button>
        <span class="pager-label tnum">Ải #${state.stageNum} · Thẻ ${state.cardIdx + 1}/4</span>
      </div>

      <article class="card">
        <div class="card-meta-bar">
          <div class="meta-badges">
            <span class="tag-pill tnum">#${String(w.id).padStart(4, "0")}</span>
            <span class="tag-pill">HSK ${w.lv} · ${escapeHtml(w.topic)}</span>
          </div>

          <div class="meta-tools">
            ${renderStepDots(state.cardIdx)}
            <button
              type="button"
              id="toggle-star-btn"
              class="icon-btn ${isStarred ? "is-active" : ""}"
              data-action="toggle-star"
              data-id="${w.id}"
              aria-label="${isStarred ? "Bỏ đánh dấu thẻ" : "Đánh dấu thẻ khó"}"
              aria-pressed="${isStarred}"
              title="Đánh dấu thẻ này"
            >
              ${icons.star(isStarred)}
            </button>
            <button
              type="button"
              id="toggle-learned-btn"
              class="icon-btn ${isLearned ? "is-learned" : ""}"
              data-action="toggle-learned"
              data-id="${w.id}"
              aria-label="${isLearned ? "Đã thuộc" : "Đánh dấu đã thuộc"}"
              aria-pressed="${isLearned}"
              title="${isLearned ? "Đã thuộc" : "Đánh dấu đã thuộc"}"
            >
              ${icons.check()}
            </button>
          </div>
        </div>

        <div class="meaning-hero">
          <div class="meaning-label">Nghĩa tiếng Việt</div>
          <h1 class="meaning-vi">${escapeHtml(w.vi)}</h1>
        </div>

        <div class="bilingual-grid">
          <section class="lang-panel en" aria-label="Tiếng Anh">
            <div class="lang-head">
              <span class="lang-code">Tiếng Anh · EN</span>
              <div class="audio-pair">
                <button
                  type="button"
                  id="speak-en-fast"
                  class="btn btn-sm"
                  data-action="speak"
                  data-lang="en-US"
                  data-rate="0.95"
                  data-text="${escapeHtml(w.en)}"
                >
                  ${icons.speaker()}
                  <span>Nghe</span>
                </button>
                <button
                  type="button"
                  id="speak-en-slow"
                  class="btn btn-sm"
                  data-action="speak"
                  data-lang="en-US"
                  data-rate="0.65"
                  data-text="${escapeHtml(w.en)}"
                >
                  ${icons.turtle()}
                  <span>0.7×</span>
                </button>
              </div>
            </div>
            <div class="word-primary" lang="en">${escapeHtml(w.en)}</div>
            <div class="word-translit">${escapeHtml(w.ipa)}</div>
            <div class="am-boi">
              <div class="am-boi-box">
                <span class="am-boi-label">Âm bồi đọc nhanh</span>
                <span class="am-boi-val">${escapeHtml(w.enBo)}</span>
              </div>
            </div>
          </section>

          <section class="lang-panel zh" aria-label="Tiếng Trung">
            <div class="lang-head">
              <span class="lang-code">Tiếng Trung · ZH</span>
              <div class="audio-pair">
                <button
                  type="button"
                  id="speak-zh-fast"
                  class="btn btn-sm"
                  data-action="speak"
                  data-lang="zh-CN"
                  data-rate="0.95"
                  data-text="${escapeHtml(w.zh)}"
                >
                  ${icons.speaker()}
                  <span>Nghe</span>
                </button>
                <button
                  type="button"
                  id="speak-zh-slow"
                  class="btn btn-sm"
                  data-action="speak"
                  data-lang="zh-CN"
                  data-rate="0.65"
                  data-text="${escapeHtml(w.zh)}"
                >
                  ${icons.turtle()}
                  <span>0.7×</span>
                </button>
              </div>
            </div>
            <div class="word-primary" lang="zh-CN">${escapeHtml(w.zh)}</div>
            <div class="word-translit">${escapeHtml(w.py)}</div>
            <div class="am-boi">
              <div class="am-boi-box">
                <span class="am-boi-label">Âm bồi đọc nhanh</span>
                <span class="am-boi-val">${escapeHtml(w.zhBo)}</span>
              </div>
            </div>
          </section>
        </div>

        <div class="mnemonic-strip">
          <span class="mnemonic-icon">${icons.lightbulb()}</span>
          <div><strong>Mẹo nhớ nhanh · Não cá vàng:</strong> ${escapeHtml(w.tip)}</div>
        </div>

        <div class="study-actions">
          ${state.cardIdx > 0
            ? `<button type="button" id="prev-card-btn" class="btn" data-action="prev-card">${icons.arrowLeft()}<span>Thẻ trước</span></button>`
            : `<button type="button" id="back-list-btn" class="btn" data-action="open-level" data-lv="${w.lv}">${icons.arrowLeft()}<span>Danh sách</span></button>`
          }
          <button type="button" id="next-card-btn" class="btn btn-primary btn-grow" data-action="next-card">
            <span>${state.cardIdx < 3 ? "Đã nhớ · Thẻ tiếp theo" : "Vào thử thách Hỏi Ngu"}</span>
            ${icons.arrowRight()}
          </button>
        </div>
        <div class="kbd-hint">Phím tắt: ← / → chuyển thẻ · A nghe Anh · T nghe Trung</div>
      </article>
    `;
  }

  // Stage Quiz (step 5/5)
  const t = state.quizTarget;
  const answered = state.quizAnswered !== null;
  const isCorrect = state.quizAnswered === t.id;

  const optsHtml = state.quizOptions.map((opt, idx) => {
    let cls = "quiz-opt";
    if (answered) {
      if (opt.id === t.id) cls += " is-correct";
      else if (opt.id === state.quizAnswered) cls += " is-wrong";
    }
    return `
      <button
        type="button"
        id="stage-quiz-opt-${idx + 1}"
        class="${cls}"
        data-action="answer-stage-quiz"
        data-id="${opt.id}"
        ${answered ? "disabled" : ""}
      >
        <span class="opt-key">${idx + 1}</span>
        <span>${escapeHtml(opt.vi)}</span>
      </button>
    `;
  }).join("");

  return `
    <div class="crumb-row">
      <button type="button" id="quiz-prev-card-btn" class="btn btn-sm" data-action="prev-card">
        ${icons.arrowLeft()}
        <span>Xem lại thẻ</span>
      </button>
      <span class="pager-label tnum">Ải #${state.stageNum} · Thử thách cuối ải</span>
    </div>

    <section class="card">
      <div class="card-meta-bar">
        <span class="tag-pill">Hỏi Ngu · Đoán Nghĩa Từ Âm Bồi</span>
        ${renderStepDots(4)}
      </div>

      <div class="meaning-hero">
        <div class="meaning-label">Nhẩm lại âm bồi này nghĩa là gì?</div>
        <h1 class="quiz-prompt-bilingual" style="margin:6px 0 0;">
          “${escapeHtml(t.enBo)}” &nbsp;·&nbsp; “${escapeHtml(t.zhBo)}”
        </h1>
        <div style="margin-top:12px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm" data-action="speak" data-lang="en-US" data-rate="0.95" data-text="${escapeHtml(t.en)}">
            ${icons.speaker()} <span>Nghe Anh</span>
          </button>
          <button type="button" class="btn btn-sm" data-action="speak" data-lang="zh-CN" data-rate="0.95" data-text="${escapeHtml(t.zh)}">
            ${icons.speaker()} <span>Nghe Trung</span>
          </button>
        </div>
      </div>

      <div class="quiz-options">${optsHtml}</div>

      ${answered ? `
        <div class="reveal-box ${isCorrect ? "is-good" : "is-bad"}">
          <strong>${isCorrect ? "Chuẩn không cần chỉnh! (+30 xu)" : "Bị troll rồi cá vàng ơi!"}</strong><br>
          <span>Đáp án: <strong>${escapeHtml(t.vi)}</strong> — ${escapeHtml(t.en)} · ${escapeHtml(t.zh)} (${escapeHtml(t.py)})</span><br>
          <span style="color:var(--ink-secondary);">Mẹo: ${escapeHtml(t.tip)}</span>
        </div>
        <div class="study-actions">
          <button type="button" id="replay-stage-btn" class="btn" data-action="start-stage" data-stage="${state.stageNum}">
            ${icons.refresh()}
            <span>Chơi lại ải</span>
          </button>
          ${state.stageNum < TOTAL_STAGES ? `
            <button type="button" id="next-stage-btn" class="btn btn-sage btn-grow" data-action="start-stage" data-stage="${state.stageNum + 1}">
              <span class="tnum">Sang Ải #${state.stageNum + 1}</span>
              ${icons.arrowRight()}
            </button>
          ` : `
            <button type="button" class="btn btn-sage btn-grow" data-action="go-home">
              <span>Hoàn tất toàn bộ 1.250 ải!</span>
            </button>
          `}
        </div>
      ` : `<div class="kbd-hint">Phím tắt: 1, 2, 3 chọn đáp án · A nghe Anh · T nghe Trung</div>`}
    </section>
  `;
}
