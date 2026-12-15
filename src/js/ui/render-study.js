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
          <span>${isDone ? `${icons.check()} Đã xong` : "4 từ →"}</span>
        </div>
        <div class="stage-tile-vi">${escapeHtml(firstWord.vi)}</div>
      </button>
    `;
  }

  return `
    <div class="crumb-row">
      <button type="button" id="back-home-btn" class="btn" data-action="go-home">
        ${icons.arrowLeft()}
        <span>Quay lại Trang Chủ</span>
      </button>
      <span class="tag-pill tnum">${escapeHtml(meta.tag)} · ${prog.doneStages}/${prog.totalStages} ải</span>
    </div>

    <section class="card">
      <p class="eyebrow">Cấp độ ${meta.lv} / 6</p>
      <h1 class="page-title">${escapeHtml(meta.name)}</h1>
      <p class="page-sub">${escapeHtml(meta.desc)} (Thẻ #${meta.cardStart} – #${meta.cardEnd})</p>
      <p class="step-hint">Bấm vào bất kỳ ô ải nào bên dưới để vào học (mỗi ải gồm 4 từ + 1 câu đố).</p>

      <div class="stage-grid">${tilesHtml}</div>

      <div class="pager-row">
        <button
          type="button"
          id="level-prev-page"
          class="btn"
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
          class="btn"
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

function renderStepBar(stepIndex) {
  let segs = "";
  for (let i = 0; i < 5; i++) {
    let cls = "step-seg";
    if (i < stepIndex) cls += " is-done";
    else if (i === stepIndex) cls += " is-current";
    segs += `<span class="${cls}" aria-hidden="true"></span>`;
  }
  return `
    <div class="step-bar-wrap">
      <div class="step-bar-head tnum">
        <span>Tiến độ trong ải (4 thẻ + 1 đố vui)</span>
        <strong>Bước ${stepIndex + 1} / 5</strong>
      </div>
      <div class="step-bar" role="progressbar" aria-valuemin="1" aria-valuemax="5" aria-valuenow="${stepIndex + 1}">
        ${segs}
      </div>
    </div>
  `;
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
        <button type="button" id="stage-to-level-btn" class="btn" data-action="open-level" data-lv="${w.lv}">
          ${icons.arrowLeft()}
          <span>Quay lại HSK ${w.lv}</span>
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
            <button
              type="button"
              id="toggle-star-btn"
              class="pill-toggle ${isStarred ? "is-active" : ""}"
              data-action="toggle-star"
              data-id="${w.id}"
              aria-label="${isStarred ? "Đã lưu thẻ từ" : "Lưu thẻ từ"}"
              aria-pressed="${isStarred}"
            >
              ${icons.star(isStarred)}
              <span>${isStarred ? "Đã lưu" : "Lưu từ"}</span>
            </button>
            <button
              type="button"
              id="toggle-learned-btn"
              class="pill-toggle ${isLearned ? "is-learned" : ""}"
              data-action="toggle-learned"
              data-id="${w.id}"
              aria-label="${isLearned ? "Đã thuộc thẻ này" : "Đánh dấu đã thuộc"}"
              aria-pressed="${isLearned}"
            >
              ${icons.check()}
              <span>${isLearned ? "Đã thuộc" : "Đánh dấu thuộc"}</span>
            </button>
          </div>
        </div>

        ${renderStepBar(state.cardIdx)}

        <div class="meaning-hero">
          <div class="meaning-label">Nghĩa tiếng Việt</div>
          <h1 class="meaning-vi">${escapeHtml(w.vi)}</h1>
        </div>

        <div class="bilingual-grid">
          <section class="lang-panel en" aria-label="Tiếng Anh">
            <div class="lang-head">
              <span class="lang-code">Tiếng Anh</span>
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
                  <span>Chậm</span>
                </button>
              </div>
            </div>
            <button
              type="button"
              class="word-tap-area"
              data-action="speak"
              data-lang="en-US"
              data-rate="0.95"
              data-text="${escapeHtml(w.en)}"
              aria-label="Chạm để nghe tiếng Anh: ${escapeHtml(w.en)}"
            >
              <span class="word-primary" lang="en">${escapeHtml(w.en)}</span>
              <span class="word-translit">${escapeHtml(w.ipa)}</span>
              <span class="am-boi">
                <span class="am-boi-box">
                  <span class="am-boi-top">
                    <span class="am-boi-label">Đọc theo âm bồi này:</span>
                    <span class="tap-cue">Chạm để nghe</span>
                  </span>
                  <span class="am-boi-val">${escapeHtml(w.enBo)}</span>
                </span>
              </span>
            </button>
          </section>

          <section class="lang-panel zh" aria-label="Tiếng Trung">
            <div class="lang-head">
              <span class="lang-code">Tiếng Trung</span>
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
                  <span>Chậm</span>
                </button>
              </div>
            </div>
            <button
              type="button"
              class="word-tap-area"
              data-action="speak"
              data-lang="zh-CN"
              data-rate="0.95"
              data-text="${escapeHtml(w.zh)}"
              aria-label="Chạm để nghe tiếng Trung: ${escapeHtml(w.zh)}"
            >
              <span class="word-primary" lang="zh-CN">${escapeHtml(w.zh)}</span>
              <span class="word-translit">${escapeHtml(w.py)}</span>
              <span class="am-boi">
                <span class="am-boi-box">
                  <span class="am-boi-top">
                    <span class="am-boi-label">Đọc theo âm bồi này:</span>
                    <span class="tap-cue">Chạm để nghe</span>
                  </span>
                  <span class="am-boi-val">${escapeHtml(w.zhBo)}</span>
                </span>
              </span>
            </button>
          </section>
        </div>

        <div class="mnemonic-strip">
          <span class="mnemonic-icon">${icons.lightbulb()}</span>
          <div><strong>Mẹo nhớ nhanh:</strong> ${escapeHtml(w.tip)}</div>
        </div>

        <div class="study-actions is-sticky-mobile">
          ${state.cardIdx > 0
            ? `<button type="button" id="prev-card-btn" class="btn btn-lg-secondary" data-action="prev-card">${icons.arrowLeft()}<span>Trước</span></button>`
            : `<button type="button" id="back-list-btn" class="btn btn-lg-secondary" data-action="open-level" data-lv="${w.lv}">${icons.arrowLeft()}<span>Danh sách</span></button>`
          }
          <button type="button" id="next-card-btn" class="btn btn-primary btn-lg btn-grow" data-action="next-card">
            <span class="tnum">${state.cardIdx < 3 ? `Tiếp theo (${state.cardIdx + 2}/4)` : "Vào câu đố vui"}</span>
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
      <button type="button" id="quiz-prev-card-btn" class="btn" data-action="prev-card">
        ${icons.arrowLeft()}
        <span>Xem lại thẻ</span>
      </button>
      <span class="pager-label tnum">Ải #${state.stageNum} · Câu đố cuối ải</span>
    </div>

    <section class="card">
      <div class="card-meta-bar">
        <span class="tag-pill">Câu Đố Cuối Ải · Đoán Nghĩa</span>
      </div>

      ${renderStepBar(4)}

      <div class="meaning-hero">
        <div class="meaning-label">Chọn 1 nghĩa tiếng Việt đúng cho câu bên dưới:</div>
        <h1 class="quiz-prompt-bilingual" style="margin:6px 0 0;">
          “${escapeHtml(t.enBo)}” &nbsp;·&nbsp; “${escapeHtml(t.zhBo)}”
        </h1>
        <div style="margin-top:12px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn" data-action="speak" data-lang="en-US" data-rate="0.95" data-text="${escapeHtml(t.en)}">
            ${icons.speaker()} <span>Nghe Anh</span>
          </button>
          <button type="button" class="btn" data-action="speak" data-lang="zh-CN" data-rate="0.95" data-text="${escapeHtml(t.zh)}">
            ${icons.speaker()} <span>Nghe Trung</span>
          </button>
        </div>
      </div>

      <div class="quiz-options">${optsHtml}</div>

      ${answered ? `
        <div class="reveal-box ${isCorrect ? "is-good" : "is-bad"}">
          <strong>${isCorrect ? "✓ ĐÚNG RỒI! (+30 xu)" : "✗ CHƯA ĐÚNG — Đừng lo, xem đáp án bên dưới:"}</strong><br>
          <span>Đáp án: <strong>${escapeHtml(t.vi)}</strong> — ${escapeHtml(t.en)} · ${escapeHtml(t.zh)} (${escapeHtml(t.py)})</span><br>
          <span style="color:var(--ink-secondary);">Mẹo nhớ: ${escapeHtml(t.tip)}</span>
        </div>
        <div class="study-actions">
          <button type="button" id="replay-stage-btn" class="btn btn-lg-secondary" data-action="start-stage" data-stage="${state.stageNum}">
            ${icons.refresh()}
            <span>Học lại ải</span>
          </button>
          ${state.stageNum < TOTAL_STAGES ? `
            <button type="button" id="next-stage-btn" class="btn btn-sage btn-lg btn-grow" data-action="start-stage" data-stage="${state.stageNum + 1}">
              <span class="tnum">Sang Ải #${state.stageNum + 1}</span>
              ${icons.arrowRight()}
            </button>
          ` : `
            <button type="button" class="btn btn-sage btn-lg btn-grow" data-action="go-home">
              <span>Hoàn tất toàn bộ 1.250 ải!</span>
            </button>
          `}
        </div>
      ` : `<div class="kbd-hint">Phím tắt: 1, 2, 3 chọn đáp án · A nghe Anh · T nghe Trung</div>`}
    </section>
  `;
}
