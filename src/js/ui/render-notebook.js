import { searchWords } from "../core/words.js";
import { icons } from "./icons.js";
import { escapeHtml } from "./utils.js";

const PER_PAGE = 24;

export function buildNotebookResults(store) {
  const { state, learnedSet, starredSet } = store;
  const matched = searchWords({
    query: state.nbQuery,
    lv: state.nbLv,
    filter: state.nbFilter,
    learnedSet,
    starredSet
  });

  const totalPages = Math.max(1, Math.ceil(matched.length / PER_PAGE));
  const page = Math.max(1, Math.min(totalPages, state.nbPage));
  state.nbPage = page;
  const slice = matched.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const listHtml = slice.length
    ? slice.map((w) => {
      const done = learnedSet.has(w.id);
      const starred = starredSet.has(w.id);
      return `
        <article class="nb-item">
          <div class="nb-item-head">
            <span class="nb-id tnum">#${w.id} · HSK ${w.lv} · ${escapeHtml(w.topic)} · Ải #${w.stageNum}</span>
            <div style="display:flex;align-items:center;gap:4px;">
              <button
                type="button"
                class="icon-btn ${starred ? "is-active" : ""}"
                style="width:30px;height:30px;"
                data-action="toggle-star"
                data-id="${w.id}"
                aria-label="${starred ? "Bỏ đánh dấu" : "Đánh dấu thẻ"}"
                aria-pressed="${starred}"
              >
                ${icons.star(starred)}
              </button>
              <button
                type="button"
                class="icon-btn ${done ? "is-learned" : ""}"
                style="width:30px;height:30px;"
                data-action="toggle-learned"
                data-id="${w.id}"
                aria-label="${done ? "Bỏ đánh dấu đã thuộc" : "Đánh dấu đã thuộc"}"
                aria-pressed="${done}"
              >
                ${icons.check()}
              </button>
              <button
                type="button"
                class="btn btn-sm"
                data-action="start-stage"
                data-stage="${w.stageNum}"
                title="Mở Ải #${w.stageNum}"
              >
                Ải #${w.stageNum}
              </button>
            </div>
          </div>

          <div class="nb-vi">${escapeHtml(w.vi)}</div>

          <div class="nb-langs">
            <div class="nb-lang-row">
              <div>
                <strong>EN</strong> ${escapeHtml(w.en)}
                <span style="color:var(--accent-vermilion-hover);font-weight:600;"> · ${escapeHtml(w.enBo)}</span>
              </div>
              <button type="button" class="btn btn-sm" data-action="speak" data-lang="en-US" data-rate="0.95" data-text="${escapeHtml(w.en)}" aria-label="Nghe tiếng Anh">
                ${icons.speaker()}
              </button>
            </div>
            <div class="nb-lang-row">
              <div>
                <strong>ZH</strong> ${escapeHtml(w.zh)} <span style="color:var(--ink-secondary);">(${escapeHtml(w.py)})</span>
                <span style="color:var(--accent-vermilion-hover);font-weight:600;"> · ${escapeHtml(w.zhBo)}</span>
              </div>
              <button type="button" class="btn btn-sm" data-action="speak" data-lang="zh-CN" data-rate="0.95" data-text="${escapeHtml(w.zh)}" aria-label="Nghe tiếng Trung">
                ${icons.speaker()}
              </button>
            </div>
          </div>

          <div class="nb-tip">Mẹo: ${escapeHtml(w.tip)}</div>
        </article>
      `;
    }).join("")
    : `<p class="page-sub" style="text-align:center;padding:28px 8px;">Không tìm thấy thẻ từ phù hợp với bộ lọc hiện tại.</p>`;

  const pagerHtml = `
    <div class="pager-row">
      <button type="button" id="nb-prev-page" class="btn btn-sm" data-action="nb-page" data-page="${page - 1}" ${page <= 1 ? "disabled" : ""}>
        ${icons.arrowLeft()} <span>Trước</span>
      </button>
      <span class="pager-label tnum">Trang ${page} / ${totalPages}</span>
      <button type="button" id="nb-next-page" class="btn btn-sm" data-action="nb-page" data-page="${page + 1}" ${page >= totalPages ? "disabled" : ""}>
        <span>Sau</span> ${icons.arrowRight()}
      </button>
    </div>
  `;

  return { count: matched.length, listHtml, pagerHtml };
}

export function renderNotebook(store) {
  const { state } = store;
  const { count, listHtml, pagerHtml } = buildNotebookResults(store);

  let lvHtml = `<button type="button" class="chip ${state.nbLv === 0 ? "is-active" : ""}" data-action="nb-lv" data-lv="0">Tất cả</button>`;
  for (let lv = 1; lv <= 6; lv++) {
    lvHtml += `<button type="button" class="chip ${state.nbLv === lv ? "is-active" : ""}" data-action="nb-lv" data-lv="${lv}">HSK ${lv}</button>`;
  }

  const statuses = [
    { id: "all", label: "Tất cả" },
    { id: "learned", label: `Đã thuộc (${state.learnedIds.length})` },
    { id: "unlearned", label: "Chưa học" },
    { id: "starred", label: `Đánh dấu (${state.starredIds.length})` }
  ];
  const statusHtml = statuses.map((s) => `
    <button type="button" class="chip is-sage ${state.nbFilter === s.id ? "is-active" : ""}" data-action="nb-filter" data-filter="${s.id}">
      ${escapeHtml(s.label)}
    </button>
  `).join("");

  return `
    <section class="card">
      <div class="card-meta-bar">
        <div>
          <p class="eyebrow" style="margin-bottom:2px;">Kho Từ Vựng 5.000 Thẻ</p>
          <h1 class="page-title" style="font-size:23px;margin:0;">Tàng Kinh Các Chống Lú</h1>
        </div>
        <span id="notebook-count" class="tag-pill tnum">${count.toLocaleString("vi-VN")} thẻ</span>
      </div>

      <div class="search-wrap">
        <span class="search-icon">${icons.search()}</span>
        <input
          id="nb-search-input"
          type="search"
          class="input"
          value="${escapeHtml(state.nbQuery)}"
          placeholder="Tìm không dấu theo #ID, tiếng Việt, Anh, Hán, Pinyin hoặc âm bồi..."
          aria-label="Tìm kiếm trong 5.000 thẻ từ"
        >
      </div>

      <div id="nb-lv-filters" class="filter-row" style="margin-bottom:8px;">${lvHtml}</div>
      <div id="nb-status-filters" class="filter-row" style="margin-top:0;margin-bottom:16px;">${statusHtml}</div>

      <div id="notebook-results" class="nb-list">${listHtml}</div>
      <div id="notebook-pagination">${pagerHtml}</div>
    </section>
  `;
}

export function updateNotebookResultsDOM(store) {
  const resultsEl = document.getElementById("notebook-results");
  const countEl = document.getElementById("notebook-count");
  const pagerEl = document.getElementById("notebook-pagination");
  if (!resultsEl || !countEl || !pagerEl) return false;
  const { count, listHtml, pagerHtml } = buildNotebookResults(store);
  countEl.textContent = `${count.toLocaleString("vi-VN")} thẻ`;
  resultsEl.innerHTML = listHtml;
  pagerEl.innerHTML = pagerHtml;
  return true;
}
