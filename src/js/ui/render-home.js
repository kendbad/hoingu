import { LEVELS_META } from "../data/levels.js";
import { TOTAL_STAGES, TOTAL_WORDS, getLevelProgress } from "../core/words.js";
import { getTitleRank } from "../core/store.js";
import { icons } from "./icons.js";
import { escapeHtml } from "./utils.js";

export function renderHome(store) {
  const { state, learnedSet, doneStagesSet } = store;
  const learnedCount = state.learnedIds.length;
  const pct = Math.min(100, (learnedCount / TOTAL_WORDS) * 100).toFixed(1);
  const nextStage = store.getNextRecommendedStage();

  const levelCardsHtml = LEVELS_META.map((meta) => {
    const prog = getLevelProgress(meta.lv, learnedSet, doneStagesSet);
    return `
      <button
        type="button"
        id="level-card-${meta.lv}"
        class="level-card"
        data-action="open-level"
        data-lv="${meta.lv}"
      >
        <div class="level-card-top">
          <span class="tag-pill">${escapeHtml(meta.tag)}</span>
          <span class="level-range tnum">Ải ${meta.stageStart}–${meta.stageEnd}</span>
        </div>
        <div class="level-name">${escapeHtml(meta.name)}</div>
        <p class="level-desc">${escapeHtml(meta.desc)}</p>
        <div class="level-foot">
          <div class="level-meta-row tnum">
            <span>${prog.learnedCards} / ${prog.totalCards} thẻ</span>
            <span>${prog.doneStages}/${prog.totalStages} ải</span>
          </div>
          <div class="progress-track slim">
            <div class="progress-fill sage" style="width:${prog.pct}%"></div>
          </div>
        </div>
      </button>
    `;
  }).join("");

  return `
    <section class="card hero-section">
      <p class="eyebrow">Song Ngữ Anh – Trung · 5.000 Thẻ</p>
      <h1 class="page-title">Học song ngữ kiểu Hỏi Ngu</h1>
      <p class="page-sub">Danh hiệu: <strong>${escapeHtml(getTitleRank(learnedCount))}</strong></p>

      <div class="progress-block">
        <div class="progress-row tnum">
          <span>Đã khai mở ${learnedCount.toLocaleString("vi-VN")} / 5.000 thẻ</span>
          <span>${pct}% · ${state.doneStages.length}/${TOTAL_STAGES} ải</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </div>

      <div class="hero-actions">
        <button type="button" id="continue-stage-btn" class="btn btn-primary" data-action="start-stage" data-stage="${nextStage}">
          ${icons.arrowRight()}
          <span class="tnum">Tiếp tục Ải #${nextStage}</span>
        </button>
        <button type="button" id="random-stage-btn" class="btn" data-action="start-random-stage">
          ${icons.shuffle()}
          <span>Mở ngẫu nhiên</span>
        </button>

        <form class="jump-form" data-action="jump-stage-form" novalidate>
          <input
            id="home-jump-input"
            type="number"
            min="1"
            max="1250"
            inputmode="numeric"
            class="input tnum"
            placeholder="Ải 1–1250"
            aria-label="Nhập số ải từ 1 đến 1250"
          >
          <button type="submit" id="home-jump-btn" class="btn">Đến ải</button>
        </form>
      </div>
    </section>

    <div class="section-head">
      <h2 class="section-title">6 Chặng Tu Luyện HSK 1 – 6</h2>
      <span class="section-note tnum">1.250 ải · 4 thẻ/ải</span>
    </div>

    <div class="level-grid">
      ${levelCardsHtml}
    </div>
  `;
}
