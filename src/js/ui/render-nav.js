import { icons } from "./icons.js";

const TABS = [
  { id: "home", label: "Trang Chủ", icon: "bookOpen", matchViews: ["home", "level", "stage"] },
  { id: "endless", label: "Hỏi Ngu", icon: "sparkles", matchViews: ["endless"] },
  { id: "listen", label: "Nghe", icon: "headphones", matchViews: ["listen"] },
  { id: "match", label: "Ghép Thẻ", icon: "zap", matchViews: ["match"] },
  { id: "notebook", label: "Từ Điển", icon: "library", matchViews: ["notebook"] }
];

export function renderTopHeader(state) {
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
        <button type="button" id="brand-home-btn" class="brand-btn" data-action="go-home" aria-label="Về trang chủ Hỏi Ngu Song Ngữ">
          <span class="brand-seal" aria-hidden="true">問</span>
          <span class="brand-name">Hỏi Ngu</span>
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

export function renderMobileNav(state) {
  const mobileTabs = TABS.map((tab) => {
    const active = tab.matchViews.includes(state.view);
    return `
      <button
        type="button"
        id="mob-nav-${tab.id}"
        class="mobile-tab ${active ? "is-active" : ""}"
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
    <nav class="mobile-nav" aria-label="Thanh điều hướng di động">
      ${mobileTabs}
    </nav>
  `;
}
