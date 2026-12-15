import { icons } from "./icons.js";

const TABS = [
  {
    id: "home",
    label: "Trang Chủ",
    switchLabel: "Về Trang Chủ",
    switchDesc: "Chọn ải & cấp độ",
    tone: "wood",
    icon: "bookOpen",
    matchViews: ["home", "level", "stage"]
  },
  {
    id: "endless",
    label: "Hỏi Ngu",
    switchLabel: "Hỏi Ngu Vô Tận",
    switchDesc: "Đoán nghĩa 3 đáp án",
    tone: "vermilion",
    icon: "sparkles",
    matchViews: ["endless"]
  },
  {
    id: "listen",
    label: "Nghe",
    switchLabel: "Luyện Tai Nghe",
    switchDesc: "Nghe loa đoán nghĩa",
    tone: "sage",
    icon: "headphones",
    matchViews: ["listen"]
  },
  {
    id: "match",
    label: "Ghép Thẻ",
    switchLabel: "Ghép Thẻ 45 Giây",
    switchDesc: "Chạm 2 ô cùng nghĩa",
    tone: "ochre",
    icon: "zap",
    matchViews: ["match"]
  },
  {
    id: "notebook",
    label: "Từ Điển",
    switchLabel: "Tra Từ Điển 5.000",
    switchDesc: "Tìm nhanh tiếng Việt",
    tone: "wood",
    icon: "library",
    matchViews: ["notebook"]
  }
];

export function renderTopHeader(state) {
  const isHome = state.view === "home";
  const desktopTabs = TABS.map((tab) => {
    const active = tab.matchViews.includes(state.view);
    return `
      <button
        type="button"
        id="nav-${tab.id}"
        class="nav-tab ${active ? "is-active" : ""}"
        data-action="nav"
        data-tab="${tab.id}"
        aria-current="${active ? "page" : "false"}"
      >
        ${icons[tab.icon]()}
        <span>${tab.label}</span>
      </button>
    `;
  }).join("");

  return `
    <header class="top-header">
      <div class="top-header-inner">
        <button
          type="button"
          id="brand-home-btn"
          class="brand-btn${isHome ? "" : " is-back-mode"}"
          data-action="go-home"
          aria-label="${isHome ? "Trang chủ Hỏi Ngu Song Ngữ" : "Quay về Trang Chủ"}"
        >
          <span class="brand-desktop-content">
            <span class="brand-seal" aria-hidden="true">問</span>
            <span class="brand-name">Hỏi Ngu</span>
          </span>
          ${isHome ? "" : `
            <span class="brand-mobile-back">
              ${icons.arrowLeft()}
              <span>Trang Chủ</span>
            </span>
          `}
        </button>

        <nav class="desktop-nav" aria-label="Điều hướng chính">
          ${desktopTabs}
        </nav>

        <div class="header-meta">
          <div class="stat-chip tnum" title="Chuỗi đúng liên tiếp và điểm tích lũy">
            <span class="streak">${icons.flame()} ${state.combo}</span>
            <span class="stat-sep">·</span>
            <span>${state.score} xu</span>
          </div>
          <button
            type="button"
            id="toggle-sound-btn"
            class="icon-btn"
            data-action="toggle-sound"
            aria-label="${state.soundOn ? "Tắt hiệu ứng âm thanh" : "Bật hiệu ứng âm thanh"}"
            aria-pressed="${state.soundOn}"
            title="${state.soundOn ? "Đang bật âm thanh" : "Đang tắt âm thanh"}"
          >
            ${state.soundOn ? icons.volumeOn() : icons.volumeOff()}
          </button>
        </div>
      </div>
    </header>
  `;
}

export function renderQuickSwitch(state) {
  if (state.view === "home" || state.view === "stage") {
    return "";
  }

  const otherTabs = TABS.filter((tab) => !tab.matchViews.includes(state.view));
  const buttonsHtml = otherTabs.map((tab) => `
    <button
      type="button"
      id="switch-nav-${tab.id}"
      class="mode-tile is-compact"
      data-action="nav"
      data-tab="${tab.id}"
    >
      <span class="mode-icon is-${tab.tone}" aria-hidden="true">${icons[tab.icon]()}</span>
      <span class="mode-text">
        <span class="mode-title">${tab.switchLabel}</span>
        <span class="mode-desc">${tab.switchDesc}</span>
      </span>
    </button>
  `).join("");

  return `
    <section class="quick-switch-card" aria-label="Chuyển sang mục khác">
      <h2 class="quick-switch-title">Chuyển sang mục khác</h2>
      <div class="mode-grid">
        ${buttonsHtml}
      </div>
    </section>
  `;
}
