import { LEVELS_META } from "../data/levels.js";
import { TOTAL_STAGES, TOTAL_WORDS, getLevelProgress } from "../core/words.js";
import { getTitleRank } from "../core/store.js";
import { icons } from "./icons.js";
import { escapeHtml } from "./utils.js";

const LEVEL_EASY_BADGES = {
  1: "Dễ nhất · Bắt đầu",
  2: "Cơ bản",
  3: "Trung cấp",
  4: "Khá",
  5: "Nâng cao",
  6: "Cao thủ"
};

const QUICK_MODES = [
  {
    tab: "endless",
    icon: "sparkles",
    tone: "vermilion",
    title: "Hỏi Ngu Vô Tận",
    desc: "Đoán nghĩa vui 3 đáp án"
  },
  {
    tab: "listen",
    icon: "headphones",
    tone: "sage",
    title: "Luyện Tai Nghe",
    desc: "Nghe loa rồi đoán nghĩa"
  },
  {
    tab: "match",
    icon: "zap",
    tone: "ochre",
    title: "Ghép Thẻ 45 Giây",
    desc: "Chạm 2 ô cùng nghĩa"
  },
  {
    tab: "notebook",
    icon: "library",
    tone: "wood",
    title: "Tra Từ Điển 5.000",
    desc: "Gõ tiếng Việt tìm ngay"
  }
];

export function renderHome(store) {
  const { state, learnedSet, doneStagesSet } = store;
  const learnedCount = state.learnedIds.length;
  const pct = Math.min(100, (learnedCount / TOTAL_WORDS) * 100).toFixed(1);
  const nextStage = store.getNextRecommendedStage();
  const isFresh = learnedCount === 0 && state.doneStages.length === 0;

  const quickModesHtml = QUICK_MODES.map((m) => `
    <button
      type="button"
      class="mode-tile"
      data-action="nav"
      data-tab="${m.tab}"
    >
      <span class="mode-icon is-${m.tone}" aria-hidden="true">${icons[m.icon]()}</span>
      <span class="mode-text">
        <span class="mode-title">${escapeHtml(m.title)}</span>
        <span class="mode-desc">${escapeHtml(m.desc)}</span>
      </span>
      <span class="mode-arrow" aria-hidden="true">→</span>
    </button>
  `).join("");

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
          <span class="level-diff ${meta.lv === 1 ? "is-start" : ""}">${escapeHtml(LEVEL_EASY_BADGES[meta.lv] || "")}</span>
        </div>
        <div class="level-name">${escapeHtml(meta.name)}</div>
        <p class="level-desc">${escapeHtml(meta.desc)}</p>
        <div class="level-foot">
          <div class="level-meta-row tnum">
            <span>${prog.learnedCards}/${prog.totalCards} thẻ · ${prog.doneStages}/${prog.totalStages} ải</span>
            <span class="level-cta">Vào học →</span>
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

      <div class="guide-strip" aria-label="Cách học nhanh 3 bước">
        <span><strong>1.</strong> Bấm loa nghe</span>
        <span><strong>2.</strong> Đọc âm bồi</span>
        <span><strong>3.</strong> Chọn đáp án vui</span>
      </div>

      <button type="button" id="continue-stage-btn" class="btn btn-primary btn-hero" data-action="start-stage" data-stage="${nextStage}">
        <span class="btn-hero-main tnum">
          <span>${isFresh ? `Bắt đầu học ngay · Ải #${nextStage}` : `Học tiếp Ải #${nextStage}`}</span>
          ${icons.arrowRight()}
        </span>
        <span class="btn-hero-sub">
          ${isFresh ? "4 từ dễ + 1 câu đố vui · Bấm vào đây!" : "Tiếp tục đúng chỗ bạn đang học"}
        </span>
      </button>

      <div class="progress-block">
        <div class="progress-row tnum">
          <span>Đã thuộc ${learnedCount.toLocaleString("vi-VN")} / 5.000 câu</span>
          <span>${pct}% · ${state.doneStages.length}/${TOTAL_STAGES} ải</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </div>

    </section>

    <div class="section-head">
      <h2 class="section-title">Chế Độ Chơi</h2>
      <span class="section-note">Chạm là vào ngay</span>
    </div>

    <div class="mode-grid">
      ${quickModesHtml}
    </div>

    <div class="section-head">
      <h2 class="section-title">Chọn Cấp Độ</h2>
      <span class="section-note tnum">1.250 ải · 4 thẻ/ải</span>
    </div>

    <div class="utility-panel">
      <div class="utility-row">
        <button type="button" id="random-stage-btn" class="btn btn-sm" data-action="start-random-stage">
          ${icons.shuffle()}
          <span>Mở ải ngẫu nhiên</span>
        </button>

        <form class="jump-form" data-action="jump-stage-form" novalidate>
          <input
            id="home-jump-input"
            type="number"
            min="1"
            max="1250"
            inputmode="numeric"
            class="input tnum"
            placeholder="Nhập số ải (1–1250)"
            aria-label="Nhập số ải từ 1 đến 1250"
          >
          <button type="submit" id="home-jump-btn" class="btn btn-sm">Đi tới</button>
        </form>
      </div>
    </div>

    <div class="level-grid">
      ${levelCardsHtml}
    </div>
  `;
}
