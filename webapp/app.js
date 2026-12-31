const tg = window.Telegram?.WebApp;

function telegramHeaders(extra) {
  const headers = extra ? Object.assign({}, extra) : {};
  const initData = tg && tg.initData ? tg.initData : "";
  if (initData) headers["X-Telegram-Init-Data"] = initData;
  return headers;
}

if (tg) {
  tg.ready();
  tg.expand();
  try {
    tg.setBackgroundColor("#080C26");
    tg.setHeaderColor("#080C26");
    if (tg.setBottomBarColor) tg.setBottomBarColor("#080C26");
  } catch (err) { /* older Telegram clients */ }
}

const UI = {
  ru: {
    lang: "ru",
    title: "Паспорт Души",
    loading: "Загружаем ваш паспорт…",
    errorTitle: "Разбор недоступен",
    open: "Открыть мой паспорт",
    explore: "Все разделы",
    coverToday: "Твой ритм на сегодня",
    coverTodayFallback: "Личный день, месяц и год",
    coverMore: "Читать о своём дне",
    back: "Назад",
    sections: "Разделы",
    openFromChat: "Откройте мини-приложение из чата с ботом после расчёта.",
    noData: "Данные пока недоступны. Сначала пройдите расчёт в боте.",
    loadError: "Ошибка загрузки данных.",
    genericError: "Разбор сейчас не собрался.",
    fallbackName: "Ваш паспорт",
    tabs: { today: "Сегодня", passport: "Паспорт", codes: "Жизненные этапы", atlas: "Атлас психосоматики", pair: "Пара", brand: "Бренд", pdf: "PDF", chancellery: "Канцелярия", chronicle: "Летопись", sky: "Небо" },
    how: "Как проявляется",
    risks: "Риски",
    advice: "Рекомендации",
    work: "Профессии",
    openFull: "Открыть полный доступ",
    pairYou: "Вы",
    pairThem: "Второй человек",
    pairLast: "Фамилия",
    pairFirst: "Имя",
    pairMiddle: "Отчество",
    pairDate: "Дата рождения",
    pdfSaving: "Подтвердите сохранение файла в Telegram.",
    pdfBrowser: "PDF открыт в браузере. Сохраните его оттуда.",
    brandTitle: "Код бренда и даты запуска",
    brandName: "Название бренда",
    brandLaunch: "Дата запуска",
    brandFounder: "Основатель",
    brandSubmit: "Собрать код бренда",
    brandWait: "Собираем код бренда…",
    brandError: "Проверьте название и дату запуска.",
    brandPositioning: "Позиционирование",
    brandMoney: "Как монетизировать",
    brandRisks: "Риски",
    brandSynergy: "Синергия с основателем",
    brandEnergy: "Энергия даты запуска",
    pdfReady: "Файл можно сохранить и открыть.",
    kicker: "Небесная канцелярия",
    pdfLocked: "Полный паспорт собирает все семь слоёв, карту ресурсов, точки роста и четыре эпохи.",
    pdfDownload: "Скачать Паспорт души",
    pdfFail: "PDF сейчас не собрался.",
    payBank: "Банк",
    payCard: "Карта",
    payRecipient: "Получатель",
    payCopy: "Скопировать",
    payCopied: "Скопировано.",
    payReturn: "Вернуться в бот и подтвердить оплату",
    payStars: "Оплата проходит в чате бота.",
    promo: "Промокод",
    promoHint: "егор",
    promoOpen: "Открыть паспорт",
    notifyTitle: "Утренние уведомления",
    notifyWhy: "Каждый день в 9:00 по Москве придёт короткое сообщение о твоём дне.",
    notifyOn: "Включены",
    notifyOff: "Выключены",
    notifyFail: "Не сохранилось. Нажми переключатель ещё раз.",
    promoNeed: "Откройте приложение из чата с ботом.",
    promoBad: "Этот код не открывает паспорт.",
    promoFail: "Код сейчас не проверился.",
  },
  en: {
    lang: "en",
    title: "Soul Passport",
    loading: "Loading your passport…",
    errorTitle: "Reading unavailable",
    open: "Open my passport",
    explore: "All sections",
    coverToday: "Your rhythm for today",
    coverTodayFallback: "Your personal day, month, and year",
    coverMore: "Read about your day",
    back: "Back",
    sections: "Sections",
    openFromChat: "Open the mini app from the bot chat after your calculation.",
    noData: "No reading yet. Finish the calculation in the bot first.",
    loadError: "Could not load the data.",
    genericError: "The reading could not be assembled.",
    fallbackName: "Your passport",
    tabs: { today: "Today", passport: "Passport", codes: "Life stages", atlas: "Atlas", pair: "Pair", brand: "Brand", pdf: "PDF", chancellery: "Office", chronicle: "Chronicle", sky: "Sky" },
    how: "How it shows up",
    risks: "Risks",
    advice: "Recommendations",
    work: "Professions",
    openFull: "Open full access",
    pairYou: "You",
    pairThem: "The other person",
    pairLast: "Last name",
    pairFirst: "First name",
    pairMiddle: "Middle name",
    pairDate: "Date of birth",
    pdfSaving: "Confirm the download in Telegram.",
    pdfBrowser: "The PDF is open in the browser. Save it from there.",
    brandTitle: "Brand code and launch date",
    brandName: "Brand name",
    brandLaunch: "Launch date",
    brandFounder: "Founder",
    brandSubmit: "Assemble the brand code",
    brandWait: "Assembling the brand code…",
    brandError: "Check the name and the launch date.",
    brandPositioning: "Positioning",
    brandMoney: "How to monetize",
    brandRisks: "Risks",
    brandSynergy: "Synergy with the founder",
    brandEnergy: "Launch-date energy",
    pdfReady: "The full document is yours. You can take it as a file.",
    kicker: "Heavenly Chancellery",
    pdfLocked: "The full passport gathers all seven layers, the resource map, the growth points, and the four life epochs.",
    pdfDownload: "Download the Soul Passport",
    pdfFail: "The PDF could not be assembled.",
    payBank: "Bank",
    payCard: "Card",
    payRecipient: "Recipient",
    payCopy: "Copy",
    payCopied: "Copied.",
    payReturn: "Return to the bot and confirm payment",
    payStars: "Payment happens in the bot chat.",
    promo: "Promo code",
    promoHint: "egor",
    promoOpen: "Open the passport",
    notifyTitle: "Morning notifications",
    notifyWhy: "A short message about your day arrives every day at 9:00 Moscow time.",
    notifyOn: "On",
    notifyOff: "Off",
    notifyFail: "It did not save. Tap the switch again.",
    promoNeed: "Open the app from the bot chat.",
    promoBad: "That code does not open the passport.",
    promoFail: "The code could not be checked.",
  },
};

const SCREENS = {
  loading: document.getElementById("screen-loading"),
  error: document.getElementById("screen-error"),
  cover: document.getElementById("screen-cover"),
  app: document.getElementById("screen-app"),
};
const coverName = document.getElementById("cover-name");
const coverDate = document.getElementById("cover-date");
const errorText = document.getElementById("error-text");
const tabBar = document.getElementById("tab-bar");
const tabPanel = document.getElementById("tab-panel");
const openPassportBtn = document.getElementById("open-passport-btn");
const backCoverBtn = document.getElementById("back-cover-btn");

const TAB_IDS = ["today", "passport", "codes", "atlas", "pair", "brand", "pdf", "chronicle"];
const TAB_COLOR = {
  today: "#F6C15B",
  passport: "#E23D4A",
  codes: "#E9C97B",
  atlas: "#3CB8C4",
  pair: "#FF7A1A",
  brand: "#C9A4FF",
  pdf: "#7EB6FF",
  chancellery: "#E9C97B",
  chronicle: "#8FD4A8",
  sky: "#9EC5FF",
};
const TAB_ICON = {
  today: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  passport: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="2" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7"/><path d="M8 8h8M8 12h8M8 16h5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  codes: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7"/><path d="M7 10h2M11 10h2M15 10h2M7 14h2M11 14h2M15 14h2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  atlas: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7"/><path d="M12 4.5c2.2 2.4 3.3 4.8 3.3 7.5s-1.1 5.1-3.3 7.5c-2.2-2.4-3.3-4.8-3.3-7.5s1.1-5.1 3.3-7.5zM4.5 12h15" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
  pair: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="9" r="2.4" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7"/><circle cx="16" cy="9" r="2.4" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7"/><path d="M4.5 18c.6-2.4 2.2-3.6 3.5-3.6s2.9 1.2 3.5 3.6M12.5 18c.6-2.4 2.2-3.6 3.5-3.6s2.9 1.2 3.5 3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  brand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 14.2 9l5.8.4-4.5 3.7 1.4 5.6L12 15.8 7.1 18.7 8.5 13 4 9.4 9.8 9z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  pdf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l5 5V20a1.5 1.5 0 0 1-1.5 1.5h-10.5A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7"/><path d="M14 3.8V9h5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
  chancellery: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h12v15H6z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7"/><path d="M9 8h6M9 12h6M9 16h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  chronicle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5h8.5L19 8v11.5H7z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7"/><path d="M15 4.8V8h3.5M9 12h6M9 16h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  sky: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7"/><path d="M12 8.2a3.2 3.2 0 1 0 3.2 3.2" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
};
let L = UI.ru;
let contentData = null;
let reading = null;
let activeTab = "today";
let passportChapter = null;
let passportReturn = null;
let bookOpening = false;
let effectiveUid = "";
const atlas = { q: "", group: "", category: "", detailId: "", groups: null, detailReturn: null, restore: null };
let atlasTimer = 0;
let atlasRequest = 0;
const codesForm = { last: "", first: "", middle: "", father: "", date: "", prevLast: "", prevFirst: "", prevMiddle: "", filled: false };
let codesResult = null;
let codesError = "";

function visibleTabs() {
  if (window.folio?.active) return folio.tabs;
  if (L.lang === "en") return TAB_IDS.filter((id) => id !== "atlas");
  return TAB_IDS;
}

const params = new URLSearchParams(window.location.search);
const dataParam = params.get("data");
const uidParam = params.get("uid");
const tgUserId = tg?.initDataUnsafe?.user?.id ? String(tg.initDataUnsafe.user.id) : "";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showScreen(name) {
  window.folio?.clearTurn();
  if (name !== "app" && window.folio?.active) tabPanel.replaceChildren();
  Object.entries(SCREENS).forEach(([key, el]) => {
    if (el) el.classList.toggle("hidden", key !== name);
  });
  syncTelegramBack();
}

function syncTelegramBack() {
  const back = tg?.BackButton;
  if (!back) return;
  const inApp = SCREENS.app && !SCREENS.app.classList.contains("hidden");
  if (inApp || document.getElementById("morning-insert")?.open) back.show();
  else back.hide();
}

// Main tabs are destinations, not a browsing-history stack.
function selectPrimaryTab(id) {
  passportReturn = null;
  if (id === "atlas") {
    atlas.detailId = "";
    atlas.detailReturn = null;
    atlas.restore = null;
    atlas.group = "";
    atlas.category = "";
  }
  showTab(id, { chapter: null, remember: false });
  if (SCREENS.app) SCREENS.app.scrollTop = 0;
}

function enterSection(id) {
  showScreen("app");
  selectPrimaryTab(id);
}

function turnCover(cover, duration) {
  const start = performance.now();
  return new Promise((resolve) => {
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      cover.style.transform = `rotateY(${(-158 * eased).toFixed(2)}deg)`;
      if (t < 1) window.setTimeout(step, 16);
      else resolve();
    };
    window.setTimeout(step, 16);
  });
}

function fadeBook(layer, duration) {
  const start = performance.now();
  return new Promise((resolve) => {
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / duration);
      layer.style.opacity = String(1 - t);
      if (t < 1) window.setTimeout(step, 16);
      else resolve();
    };
    step();
  });
}

function playBookOpen(nextId) {
  if (window.folio?.active) return folio.open(nextId);
  const layer = document.getElementById("book-open");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!layer || reduce) {
    enterSection(nextId);
    return;
  }
  if (bookOpening) return;
  bookOpening = true;
  const kicker = layer.querySelector(".book-kicker");
  const title = layer.querySelector(".book-title");
  const owner = layer.querySelector(".book-owner");
  const when = layer.querySelector(".book-when");
  if (kicker) kicker.textContent = L.kicker;
  if (title) title.textContent = L.title;
  if (owner) owner.textContent = coverName.textContent;
  if (when) when.textContent = coverDate.textContent;
  const cover = layer.querySelector(".book-cover3d");
  layer.style.opacity = "1";
  if (cover) cover.style.transform = "rotateY(0deg)";
  layer.hidden = false;
  enterSection(nextId);
  const finish = () => {
    layer.hidden = true;
    layer.style.opacity = "";
    if (cover) cover.style.transform = "";
    bookOpening = false;
  };
  if (!cover) {
    finish();
    return;
  }
  turnCover(cover, 1050).then(() => fadeBook(layer, 420)).then(finish);
}

function goBack() {
  if (window.diary?.back()) return;
  const insert = document.getElementById("morning-insert");
  if (insert?.open) return insert.close();
  if (SCREENS.app?.classList.contains("hidden")) return;
  if (activeTab === "passport" && passportChapter !== null) {
    const prev = passportReturn;
    passportReturn = null;
    showTab("passport", { chapter: null, remember: false });
    if (prev) {
      if (SCREENS.app) SCREENS.app.scrollTop = prev.scrollTop;
      tabPanel.querySelector(`[data-chapter="${prev.chapter}"]`)?.focus({ preventScroll: true });
    }
    return;
  }
  if (activeTab === "atlas") {
    if (atlas.detailId) {
      returnFromAtlasCard();
      return;
    }
    if (!atlas.q.trim() && (atlas.category || atlas.group)) {
      atlasUp();
      return;
    }
  }
  passportReturn = null;
  showScreen("cover");
}

function showError(text) {
  if (errorText) errorText.textContent = text;
  showScreen("error");
}

function applyLocale(locale) {
  L = UI[locale] || UI.ru;
  document.documentElement.lang = L.lang;
  document.title = L.title;
  const loading = document.querySelector(".loading-text");
  if (loading) loading.textContent = L.loading;
  const errorTitle = document.querySelector("#screen-error h1");
  if (errorTitle) errorTitle.textContent = L.errorTitle;
  document.querySelectorAll(".shell-kicker").forEach((node) => {
    node.textContent = L.kicker;
  });
  const headerTitle = document.querySelector(".app-header-title");
  if (headerTitle) headerTitle.textContent = L.title;
  if (openPassportBtn) openPassportBtn.textContent = L.open;
  if (backCoverBtn) backCoverBtn.setAttribute("aria-label", L.back);
  const coverSections = document.getElementById("cover-sections");
  if (coverSections) coverSections.setAttribute("aria-label", L.sections);
}

function splitProfileName(fio) {
  const parts = String(fio || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2 || parts[0] === "—") return { last: "", first: "", middle: "" };
  const middle = parts.slice(2).join(" ");
  return { last: parts[0], first: parts[1], middle: middle === "-" ? "" : middle };
}

function splitProfileDate(value) {
  const match = String(value || "").match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (!match) return "";
  return `${match[1]}.${match[2]}.${match[3]}`;
}

function block(label, text) {
  const value = String(text || "").trim();
  if (!value) return "";
  return `<p class="pair-k">${escapeHtml(label)}</p><p class="story-copy">${escapeHtml(value)}</p>`;
}

function lockedCard(title, teaser) {
  return `<article class="story-card is-locked">
    <div class="lock-mark" aria-hidden="true">🔒</div>
    <h3>${escapeHtml(title || "")}</h3>
    <p class="teaser">${escapeHtml(teaser || "")}</p>
    <button type="button" class="btn-primary open-full">${escapeHtml(L.openFull)}</button>
  </article>`;
}

const MOON_PHASES = ["Новолуние", "Растущий серп", "Первая четверть", "Растущая Луна", "Полнолуние", "Убывающая Луна", "Последняя четверть", "Старый серп"];
const MOON_PHASES_EN = ["New moon", "Waxing crescent", "First quarter", "Waxing moon", "Full moon", "Waning moon", "Last quarter", "Old crescent"];
const ENTRY_TYPES = [
  { key: "thought", label: "Мысль", stamp: "МЫСЛЬ" },
  { key: "vow", label: "Обет", stamp: "ОБЕТ" },
  { key: "gratitude", label: "Благодарность", stamp: "БЛАГОДАРНОСТЬ" },
  { key: "revelation", label: "Озарение", stamp: "ОЗАРЕНИЕ" },
];
const PETITION_KINDS = [
  { key: "mercy", title: "О милости", dept: "Отдел Милости" },
  { key: "clarity", title: "О ясности", dept: "Отдел Ясности" },
  { key: "meeting", title: "О встрече", dept: "Отдел Встреч" },
  { key: "strength", title: "О силе", dept: "Отдел Силы" },
];

function moonCycle(date = new Date()) {
  const synodic = 29.530588853;
  const known = Date.UTC(2000, 0, 6, 18, 14, 0);
  const days = (date.getTime() - known) / 86400000;
  return ((days % synodic) + synodic) % synodic / synodic;
}

function entryTypes() {
  if (L.lang !== "en") return ENTRY_TYPES;
  const labels = {
    thought: ["Thought", "THOUGHT"],
    vow: ["Vow", "VOW"],
    gratitude: ["Gratitude", "GRATITUDE"],
    revelation: ["Insight", "INSIGHT"],
  };
  return ENTRY_TYPES.map((item) => ({ ...item, label: labels[item.key][0], stamp: labels[item.key][1] }));
}

function moonPhaseName(cycle) {
  const names = L.lang === "en" ? MOON_PHASES_EN : MOON_PHASES;
  return names[Math.floor(cycle * 8 + 0.5) % 8];
}

function moonSvg(cycle, size = 56) {
  const r = 43;
  const waxing = cycle < 0.5;
  const amount = waxing ? cycle : 1 - cycle;
  const k = Math.cos(2 * Math.PI * amount);
  const rx = Math.max(0.01, Math.abs(k) * r);
  const sweep = k > 0 ? 0 : 1;
  const d = `M 50 ${50 - r} A ${r} ${r} 0 0 1 50 ${50 + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweep} 50 ${50 - r} Z`;
  const flip = waxing ? "" : ' transform="translate(100 0) scale(-1 1)"';
  return `<svg class="moon" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="rgba(233,201,123,0.16)"/><circle cx="50" cy="50" r="${r}" fill="#151B40" stroke="rgba(255,255,255,0.22)" stroke-width="1"/><g${flip}><path d="${d}" fill="#FFF0C2"/></g></svg>`;
}

function roundStamp(top, bottom) {
  return `<div class="round-stamp"><span>${escapeHtml(top)}</span><b>✦</b><span>${escapeHtml(bottom)}</span></div>`;
}

function legacyEnglishSeries(name) {
  let value = 0;
  const source = String(name || "");
  for (let index = 0; index < source.length; index += 1) value = (value * 33 + source.charCodeAt(index)) % 1000000;
  return `HC ${String(value).padStart(6, "0")}`;
}

function morningNotesOn() {
  return contentData?.notifications_enabled === true;
}

function notifyBell() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.2 16.2h11.6c-.7-1-1.1-2.2-1.1-3.5V10a4.7 4.7 0 0 0-9.4 0v2.7c0 1.3-.4 2.5-1.1 3.5z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 16.4a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
}

function morningNotesRow() {
  const on = morningNotesOn();
  return `<section class="notify-row">
    <span class="notify-icon">${notifyBell()}</span>
    <span class="notify-copy">
      <b>${escapeHtml(L.notifyTitle)}</b>
      <small>${escapeHtml(L.notifyWhy)}</small>
    </span>
    <span class="notify-side">
      <button type="button" class="notify-switch" role="switch" aria-checked="${on ? "true" : "false"}" aria-label="${escapeHtml(L.notifyTitle)}">
        <span class="notify-knob"></span>
      </button>
      <span class="notify-state">${escapeHtml(on ? L.notifyOn : L.notifyOff)}</span>
    </span>
  </section>`;
}

function paintMorningNotes(on, label) {
  window.folio?.updateBells(on, label);
  const word = label || (on ? L.notifyOn : L.notifyOff);
  document.querySelectorAll(".notify-switch").forEach((button) => {
    button.setAttribute("aria-checked", on ? "true" : "false");
  });
  document.querySelectorAll(".notify-state").forEach((state) => {
    state.textContent = word;
  });
}

let savingMorningNotes = false;
async function setMorningNotes(enabled) {
  if (savingMorningNotes) return;
  const previous = morningNotesOn();
  if (!effectiveUid) {
    paintMorningNotes(previous, L.notifyFail);
    return;
  }
  savingMorningNotes = true;
  paintMorningNotes(enabled);
  let failed = false;
  try {
    const response = await fetch(`data/${effectiveUid}/notifications`, {
      method: "POST",
      headers: telegramHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ enabled }),
    });
    if (!response.ok) throw new Error("save failed");
    if (contentData) contentData.notifications_enabled = enabled;
  } catch (err) {
    failed = true;
    console.error(err);
  } finally {
    savingMorningNotes = false;
    paintMorningNotes(morningNotesOn(), failed ? L.notifyFail : "");
  }
}

function identityCard({ isCover = false } = {}) {
  const meta = reading?.meta || {};
  const name = meta.full_fio || (isCover ? coverName.textContent : "") || L.fallbackName;
  const date = meta.dob || (isCover ? coverDate.textContent : "") || "";
  const access = (reading?.is_paid || reading?.free_reading) ? (L.lang === "en" ? "Full" : "Полный") : (L.lang === "en" ? "Basic" : "Базовый");
  const heading = isCover ? "h1" : "h2";
  const series = L.lang === "en"
    ? legacyEnglishSeries(name)
    : (/^[1-9]{3} [1-9]{3} [1-9]{3}$/.test(meta.personal_code || "") ? meta.personal_code : "—");
  return `<article class="id-card">
      <div class="id-foil" aria-hidden="true"></div>
      <div class="id-top">
        <div><p class="id-authority">${escapeHtml(L.kicker)}</p><${heading}>${escapeHtml(L.lang === "en" ? "Soul passport" : "Паспорт души")}</${heading}></div>
        <p class="id-series"><span>${L.lang === "en" ? "SERIES" : "СЕРИЯ · №"}</span>${escapeHtml(series)}</p>
      </div>
      <div class="id-fields">
        <p><span>${L.lang === "en" ? "NAME" : "ИМЯ"}</span>${escapeHtml(name)}</p>
        <p><span>${L.lang === "en" ? "BIRTH" : "ДАТА"}</span>${escapeHtml(date)}</p>
        <p><span>${L.lang === "en" ? "ACCESS" : "ДОСТУП"}</span>${escapeHtml(access)}</p>
      </div>
    </article>`;
}

function deskKey() {
  const meta = reading?.meta || {};
  return `passport-desk:${effectiveUid || meta.full_fio || "guest"}`;
}

function loadDesk() {
  try {
    const saved = JSON.parse(localStorage.getItem(deskKey()) || "");
    return {
      entries: Array.isArray(saved?.entries) ? saved.entries : [],
      petitions: Array.isArray(saved?.petitions) ? saved.petitions : [],
      stars: Array.isArray(saved?.stars) ? saved.stars : [],
    };
  } catch (err) {
    return { entries: [], petitions: [], stars: [] };
  }
}

function saveDesk(desk) {
  localStorage.setItem(deskKey(), JSON.stringify(desk));
}

function sealState(desk) {
  const gratitude = desk.entries.filter((entry) => entry.type === "gratitude").length;
  const phase = moonPhaseName(moonCycle());
  return [
    ["first-breath", "Первый вдох", "Первого вдоха", true],
    ["first-entry", "Первая запись", "Первой записи", desk.entries.length > 0],
    ["seven-entries", "Семь записей", "Семи записей", desk.entries.length >= 7],
    ["first-petition", "Прошение", "Прошения", desk.petitions.length > 0],
    ["gratitude", "Благодарность", "Благодарности", gratitude >= 3],
    ["fullmoon", "Полнолуние", "Полнолуния", desk.entries.some((entry) => entry.moon === "Полнолуние" || entry.moon === "Full moon")],
    ["newmoon", "Новолуние", "Новолуния", desk.entries.some((entry) => entry.moon === "Новолуние" || entry.moon === "New moon")],
    ["sky", "Небо", "Неба", desk.stars.length > 0],
  ].map(([id, title, genitive, open]) => ({ id, title, genitive, open, phase }));
}

const TODAY_ORDER = {
  "Семилетний этап": 0,
  "Seven-year stage": 0,
  "Личный день": 1,
  "Day": 1,
  "Личный месяц": 2,
  "Month": 2,
  "Личный год": 3,
  "Year": 3,
};

function msUntilAppDay(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Moscow",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now).map((part) => [part.type, part.value]));
  const elapsed = (Number(parts.hour) * 3600 + Number(parts.minute) * 60 + Number(parts.second)) * 1000;
  const day = 24 * 60 * 60 * 1000;
  const gate = 60 * 1000;
  const wait = elapsed < gate ? gate - elapsed : day - elapsed + gate;
  return Math.max(250, wait - now.getMilliseconds());
}

let dayTimer;
function scheduleAppDay() {
  window.clearTimeout(dayTimer);
  dayTimer = window.setTimeout(async () => {
    try {
      const ready = await loadReading();
      const app = document.getElementById("screen-app");
      if (ready && app && !app.classList.contains("hidden")) {
        showTab(activeTab, { remember: false, chapter: passportChapter });
      }
      if (ready) renderCoverToday();
    } catch (err) {
      console.error(err);
    }
    scheduleAppDay();
  }, msUntilAppDay());
}

function renderToday() {
  const today = reading?.tabs?.today || {};
  const cards = (today.cards || []).slice().sort((a, b) => (TODAY_ORDER[a.horizon] ?? 9) - (TODAY_ORDER[b.horizon] ?? 9));
  const cycle = moonCycle();
  const stage = today.life_stage ? renderCodeStage(today.life_stage, { today: true, activePosition: today.life_stage.active_position }) : "";
  if (window.folio?.active && window.dayLeaf) return dayLeaf.render(today, cards, stage, cycle);
  const body = cards.map((row) => `<article class="story-card">
      <p class="pair-k">${escapeHtml(row.horizon || "")}</p>
      <h3>${escapeHtml(row.period || "")}</h3>
      <p>${escapeHtml(row.focus || "")}</p>
    </article>`).join("");
  return `${morningNotesRow()}<div class="live-row">${moonSvg(cycle, 42)}<p>${escapeHtml(L.kicker)} · ${escapeHtml(moonPhaseName(cycle))}</p></div>
    <p class="today-date">${escapeHtml(today.date || "")}</p>
    <h2 class="pair-title">${escapeHtml(today.headline || "")}</h2>${stage}${body}`;
}

function resourceLevel(line) {
  const chip = line.chip || "";
  const label = line.level || "";
  if (!chip) return `<p class="pair-k">${escapeHtml(label)}</p>`;
  return `<p class="resource-level" data-level="${escapeHtml(chip)}">${escapeHtml(label)}</p>`;
}

function isPhysicalChapter(section) {
  return L.lang === "ru" && section?.id === "drevo_1";
}

function taskParagraphs(key, text, card) {
  const paragraphs = text.split("\n\n");
  if (key === "questions" && (card.balance || card.tuning)) {
    // Topic values stay plain text for readers already open in Telegram.
    const items = paragraphs.map((q) => `<li>${escapeHtml(q.replace(/^\d+\.\s*/, ""))}</li>`);
    return `<ol class="spirit-questions">${items.join("")}</ol>`;
  }
  const examples = key === "manifestation" && (card.week_steps || card.balance);
  const highlight = key === "integration"
    || (card.social_topics && (key === "professions" || key === "practice"))
    || examples;
  const body = paragraphs.map((paragraph) => {
    const separator = paragraph.indexOf(" — ");
    const content = highlight && separator > 0
      ? `<strong>${escapeHtml(paragraph.slice(0, separator))}</strong>${escapeHtml(paragraph.slice(separator))}`
      : escapeHtml(paragraph);
    return `<p class="passport-reader-copy">${content}</p>`;
  }).join("");
  return examples ? `<div class="life-examples">${body}</div>` : body;
}

function lifeTaskPractice(steps) {
  return `<section class="life-week">
    <h3>Три шага на неделю</h3>
    <ol>${steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
  </section>`;
}

function professionList(guide, body) {
  return `<div class="profession-list">
    <p class="profession-guide">${escapeHtml(guide)}</p>
    <div class="profession-search">
      <input type="text" autocomplete="off" enterkeyhint="search" aria-label="Поиск по профессиям и направлениям" placeholder="Поиск по списку">
      <button type="button" aria-label="Очистить поиск" hidden>×</button>
    </div>
    <p class="profession-status" role="status"></p>
    ${body}
  </div>`;
}

function bindProfessionList(list) {
  const input = list.querySelector("input");
  const clear = list.querySelector("button");
  const status = list.querySelector('[role="status"]');
  const rows = [...list.querySelectorAll(".passport-reader-copy")];
  const normalize = (text) => text.toLowerCase().replace(/ё/g, "е").replace(/[\s‐‑–—-]+/g, " ").trim();
  const texts = rows.map((row) => normalize(row.textContent));
  const filter = () => {
    const query = normalize(input.value);
    let count = 0;
    rows.forEach((row, i) => {
      row.hidden = !texts[i].includes(query);
      if (!row.hidden) count++;
    });
    clear.hidden = !input.value;
    status.textContent = !query ? "" : count
      ? `Показано направлений ${count} из ${rows.length}`
      : "Совпадений нет. Попробуйте часть слова или посмотрите весь список.";
  };
  input.addEventListener("input", filter);
  clear.addEventListener("click", () => {
    input.value = "";
    filter();
    input.focus();
  });
  const fold = list.closest("details");
  fold.addEventListener("toggle", () => {
    if (!fold.open && input.value) {
      input.value = "";
      filter();
    }
  });
}

function renderPassportReadingCard(card, { hideTitle = false } = {}) {
  const fold = (label, content) => {
    const text = String(content || "");
    if (!text.trim()) return "";
    return `<details class="passport-reader-fold"><summary>${escapeHtml(label)}</summary>
      <div class="passport-reader-fold-body"><p class="passport-reader-copy">${escapeHtml(text)}</p></div>
    </details>`;
  };
  const topics = card.task_topics || card.social_topics;
  if (topics?.length) {
    return topics.map(([key, label]) => {
      const body = taskParagraphs(key, card[key], card);
      if (key === "task") {
        const note = card.intro_note ? `<p class="family-note">${escapeHtml(card.intro_note)}</p>` : "";
        return `<article class="passport-reader-main task-intro"><h3>${escapeHtml(label)}</h3>${body}</article>${note}`;
      }
      let content = body;
      if (key === "professions" && card.profession_guide) content = professionList(card.profession_guide, body);
      if (key === "practice" && card.week_steps) content += lifeTaskPractice(card.week_steps);
      if (key === "situations" && card.goal) {
        content += `<aside class="life-reflection"><h3>Пример из жизни</h3>${taskParagraphs("goal", card.goal, card)}</aside>`;
      }
      if (key === "practice" && card.action) {
        content += ["action", "recommendations"].map((step) => `
          <section class="life-week"><h3>${escapeHtml(card[step + "_title"])}</h3>
            ${taskParagraphs(step, card[step], card)}</section>`).join("");
      }
      if (key === "progress" && card.reflection) {
        content += `<aside class="life-reflection"><h3>Вопрос для себя</h3><p>${escapeHtml(card.reflection)}</p></aside>`;
      }
      return `<details class="passport-reader-fold"><summary>${escapeHtml(label)}</summary>
        <div class="passport-reader-fold-body">${content}</div></details>`;
    }).join("");
  }
  const manifestation = String(card.manifestation || "");
  const title = !hideTitle && card.title ? `<h3 class="passport-reader-card-title">${escapeHtml(card.title)}</h3>` : "";
  return `${title}${manifestation.trim() ? `<article class="passport-reader-main"><h3>${escapeHtml(L.how)}</h3>
      <p class="passport-reader-copy">${escapeHtml(manifestation)}</p></article>` : ""}
    ${fold(L.risks, card.risks)}
    ${fold(L.advice, card.recommendations)}
    ${fold(L.work, card.professions)}`;
}

function renderSection(section) {
  if (section.locked) return lockedCard(section.title, section.teaser);
  const lead = section.lead ? `<p class="resource-lead">${escapeHtml(section.lead)}</p>` : "";
  if (missingFamilyProgram(section)) {
    return `<section class="passport-section passport-reader-chapter">
      <h2 class="pair-title" id="passport-reader-heading" tabindex="-1">${escapeHtml(section.title)}</h2>
      ${lead}
      <p class="family-note">Для расчёта родовой программы нужно отчество. Если у вас его нет, эту главу можно пропустить.</p>
    </section>`;
  }
  const physical = isPhysicalChapter(section);
  const entries = section.cards || [];
  const firstTopic = entries.findIndex((card) => !card.locked && card.title);
  const cards = entries.map((card, index) => {
    if (card.locked) return lockedCard(card.title, card.teaser);
    if (entries.length < 2 || !card.title) return renderPassportReadingCard(card);
    return `<details class="passport-reader-fold passport-reader-topic"${index === firstTopic ? " open" : ""}>
      <summary>${escapeHtml(card.title)}</summary>
      <div class="passport-reader-fold-body">${renderPassportReadingCard(card, { hideTitle: true })}</div>
    </details>`;
  }).join("");
  const definition = section.definition ? `<details class="passport-reader-fold">
    <summary>Что такое родовой эгрегор?</summary>
    <div class="passport-reader-fold-body"><p class="passport-reader-copy">${escapeHtml(section.definition)}</p></div>
  </details>` : "";
  const lines = (section.lines || []).map((line) => `<article class="story-card">
      <h3>${escapeHtml(line.title || "")}</h3>
      ${resourceLevel(line)}
      <p>${escapeHtml(line.description || "")}</p>
    </article>`).join("");
  const timeline = (section.timeline || []).map((row) => `<article class="story-card">
      <p class="pair-k">${escapeHtml(row.horizon || "")}</p>
      <h3>${escapeHtml(row.period || "")}</h3>
      <p>${escapeHtml(row.focus || "")}</p>
    </article>`).join("");
  const epochs = (section.epochs || []).map((row) => `<article class="story-card">
      <p class="pair-k">${escapeHtml(row.title || "")}</p>
      <h3>${escapeHtml(row.period || "")}</h3>
      <p>${escapeHtml(row.focus || "")}</p>
    </article>`).join("");
  const note = section.disclaimer
    ? `<p class="muted">${escapeHtml(section.disclaimer)}</p>`
    : "";
  const physicalContext = physical
    ? '<p class="passport-reader-context">Авторский текст для самонаблюдения, не оценка здоровья и не медицинская рекомендация.</p>'
    : "";
  return `<section class="passport-section passport-reader-chapter"><h2 class="pair-title" id="passport-reader-heading" tabindex="-1">${escapeHtml(section.title || "")}</h2>${lead}${definition}${physicalContext}${cards}${lines}${timeline}${epochs}${note}</section>`;
}

function chapterTitle(title) {
  return String(title || "").replace(/^\d+\.\s*/, "");
}

const TOC_COLOR = ["#5B4B9E", "#B07E28", "#2E8090", "#7D5BA6", "#96485E", "#4F7A3E", "#345E8C", "#2E7D87", "#C9A24B"];
const SPHERE_PREP = {
  1: "одной сфере", 2: "двум сферам", 3: "трём сферам", 4: "четырём сферам", 5: "пяти сферам",
  6: "шести сферам", 7: "семи сферам", 8: "восьми сферам", 9: "девяти сферам",
};
const TOC_DESC = {
  ru: {
    layer_1: "характер, решения и жизненная задача",
    layer_2: "сильные стороны и их уровень",
    layer_3: "таланты, желания, первое впечатление и опора на семью",
    layer_4: "физический ресурс, эмоции, мышление, зрелость и семейный сценарий",
    layer_5: "уроки перемен, навыки и главный вызов",
    layer_6: "дело, деньги и отношения: роль в обществе и профессии",
    layer_7: "циклы жизни · четыре периода · итог",
    layer_8: "телесный паттерн, зона сигнала и триггер зажима",
    synthesis: "как качества складываются в одну формулу",
  },
  en: {
    layer_1: "character, decisions, and the life task",
    layer_2: "strengths and their level",
    layer_3: "talents, wishes, first impression, and family support",
    layer_4: "body, feelings, thinking, steadiness, and the family pattern",
    layer_5: "the lesson, the skills, and the main challenge",
    layer_6: "your role, money, and a close relationship",
    layer_7: "today's rhythms, four periods, and the summary",
    layer_8: "the body pattern, the first signal, and the feeling that tightens",
    synthesis: "how the qualities come together",
  },
};

function tocDescription(section, id) {
  if (section.toc_description) return section.toc_description;
  if (id === "layer_2" && L.lang !== "en" && Array.isArray(section?.lines) && SPHERE_PREP[section.lines.length]) {
    return `сильные стороны и их уровень по ${SPHERE_PREP[section.lines.length]}`;
  }
  const pack = L.lang === "en" ? TOC_DESC.en : TOC_DESC.ru;
  return pack[id] || String(section?.lead || "");
}

function chapterSymbol(drawing) {
  return `<svg viewBox="0 0 48 48" width="36" height="36" fill="currentColor" aria-hidden="true" focusable="false">
  <circle cx="24" cy="24" r="22.4" fill="#30265a" stroke="currentColor" stroke-opacity=".9" stroke-width="1.5"/>
  ${drawing}
</svg>`;
}

// The contents display order can change independently of the chapter IDs.
const CHAPTER_SYMBOLS = new Map([
  // Физическое тело
  ["drevo_1", chapterSymbol(`
    <circle cx="24" cy="11.3" r="3.4"/>
    <path d="M7.8 13.4c.5-.8 1.2-.6 2.3-.1 4.7 2.3 9.1 3.3 13.9 3.3s9.2-1 13.9-3.3c1.1-.5 1.8-.7 2.3.1
      .4.7-.2 1.4-1.2 2.1-2.4 1.7-6.4 3.4-9.2 4.4-1.6.5-2.3 2-2.1 4.4.2 3.2 2.1 8.2 4.7 13.4
      .8 1.5-1.3 2.5-2.3 1.2-2.5-3.3-4.1-7.3-6.1-10.9-2 3.6-3.6 7.6-6.1 10.9-1 1.3-3.1.3-2.3-1.2
      2.6-5.2 4.5-10.2 4.7-13.4.2-2.4-.5-3.9-2.1-4.4-2.8-1-6.8-2.7-9.2-4.4-1-.7-1.6-1.4-1.2-2.1Z"/>
    <path fill="#30265a" d="M24 17.6c.4 2.2 1 2.9 3 3.3-2 .4-2.6 1-3 3.4-.4-2.4-1-3-3-3.4 2-.4 2.6-1.1 3-3.3Z"/>
    <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.4" d="M12.6 40.1q11.4-4 22.8 0"/>`)],
  // Астральное тело
  ["drevo_2", chapterSymbol(`
    <path d="M24 27C20 23.9 13 19.5 13 14.8 13 9 20.2 7 24 12.3 27.8 7 35 9 35 14.8 35 19.5 28 23.9 24 27Z"/>
    <path fill="#30265a" d="M24 13.7Q24.6 17 27.8 17.5 24.6 18.2 24 21.7 23.4 18.2 20.2 17.5 23.4 17 24 13.7Z"/>
    <path d="M9.5 30.4q3.6-3 7.25 0t7.25 0 7.25 0 7.25 0M13.5 35.4q3.5 2.7 7 0t7 0 7 0" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`)],
  // Ментальное тело
  ["drevo_3", chapterSymbol(`
    <path d="M7.7 24.5Q24 5.7 40.3 24.5 24 43.3 7.7 24.5Z" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="24" cy="24.5" r="6.3"/>
    <path fill="#30265a" d="M24 20q.7 3.8 4.2 4.5-3.5.7-4.2 4.5-.7-3.8-4.2-4.5 3.5-.7 4.2-4.5Z"/>
    <path d="M24 8v3.3M14.8 10.8l1.8 2.8m16.6-2.8-1.8 2.8" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="24" cy="38.1" r="1.4"/>`)],
  // Жизненная задача
  ["drevo_4", chapterSymbol(`
    <path d="M17 40C15 32 30 32.5 28.5 29 27.3 26.1 14 25.3 24.9 20.8 19 25 33.9 24.6 33.5 29.7 33.2 34 23.6 35.9 25.8 40Z"/>
    <path d="M7.7 21q5.2-2.6 11.1-.6m10.4 0q5.9-2 11.1.6M24 6.8v2.4M14.4 10.3l1.9 2m17.3-2-1.9 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18 18a6 6 0 0 1 12 0q-6-.9-12 0Z"/>`)],
  // Энергетика Высшего Я
  ["drevo_6", chapterSymbol(`
    <path d="M24 6l3.5 11.6L36 12l-5.6 8.5L42 24l-11.6 3.5L36 36l-8.5-5.6L24 42l-3.5-11.6L12 36l5.6-8.5L6 24l11.6-3.5L12 12l8.5 5.6Z"/>
    <path fill="#30265a" d="M24 14q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10Z"/>
    <circle cx="24" cy="24" r="2.2"/>`)],
  // Социальная задача
  ["drevo_8", chapterSymbol(`
    <circle cx="24" cy="14" r="4"/>
    <circle cx="11.5" cy="20.7" r="3.1"/>
    <circle cx="36.5" cy="20.7" r="3.1"/>
    <path d="M16 31v-3.8a8 8 0 0 1 16 0V31Q24 33 16 31ZM8 29.6q.7-4.8 6.2-5.1-.6 2.5-.4 6.3-2.6 0-5.8-1.2ZM40 29.6q-.7-4.8-6.2-5.1.6 2.5.4 6.3 2.6 0 5.8-1.2Z"/>
    <path fill="#30265a" d="M24 21q.7 3.9 4 4.5-3.3.6-4 4.5-.7-3.9-4-4.5 3.3-.6 4-4.5Z"/>
    <path d="M11 33.7q13 5.8 26 0" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/>`)],
  // Задача духовного развития
  ["drevo_9", chapterSymbol(`
    <path d="M24 9.2Q14.6 20.3 24 31.2 33.4 20.3 24 9.2ZM11.6 15.5c2.7.8 4.8 2 5.9 3.6-.1 4.7 1.4 7.9 3.5 11.3-6.6-2.9-9.6-8-9.4-14.9Z
      M36.4 15.5c-2.7.8-4.8 2-5.9 3.6.1 4.7-1.4 7.9-3.5 11.3 6.6-2.9 9.6-8 9.4-14.9ZM7.3 24.6C10 25 11.7 26 14 28q3.2 3.5 8.6 5.1Q12 35 7.3 24.6ZM40.7 24.6C38 25 36.3 26 34 28q-3.2 3.5-8.6 5.1Q36 35 40.7 24.6Z"/>
    <path d="M14.5 36q9.5 2.3 19 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    <path fill="#30265a" d="M24 15.9q.4 3.7 2.8 4.3-2.4.6-2.8 4.3-.4-3.7-2.8-4.3 2.4-.6 2.8-4.3Z"/>`)],
]);

function tocLine(index, title, desc, locked, { position = index, symbol = "", hideBadge = false } = {}) {
  const num = String(position + 1).padStart(2, "0");
  return `<button type="button" class="toc-line${locked ? " is-locked" : ""}" data-chapter="${index}" style="--c:${TOC_COLOR[index % TOC_COLOR.length]}">
      ${hideBadge ? "" : `<span class="toc-badge${symbol ? " toc-symbol" : ""}">${symbol || num}</span>`}
      <span class="toc-title">${escapeHtml(title)}</span>
      <span class="toc-desc">${escapeHtml(desc)}</span>
    </button>`;
}

// Only group the two entries for display. The reader keeps the original API indices.
function familyChapters(sections) {
  if (L.lang !== "ru") return [];
  const pair = ["drevo_5", "drevo_7"].map((id) => sections.findIndex((s) => s.id === id));
  return pair.includes(-1) ? [] : pair;
}

function missingFamilyProgram(section) {
  return L.lang === "ru" && section.id === "drevo_7" && !section.locked
    && reading?.meta?.patronymic_missing === true;
}

const FAMILY_TREE = `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" fill="none"
  stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
  <path opacity=".5" d="M10 37a20 20 0 1 1 28 0M15 41q9 5 18 0"/>
  <path d="M24 12v15q0 8-11 10m11-10q0 8 11 10m-11-6v9m-6-1 6-5 6 5
    M11 22q13 1 13 9 0-8 13-9M15 15q9 3 9 9 0-6 9-9M17 23l-1-4m15 4 1-4"/>
  <g fill="currentColor" stroke="none">
    <path d="M24 6q-4 5 0 9 4-4 0-9M13 10q-1 6 6 7-1-6-6-7M35 10q1 6-6 7 1-6 6-7
      M7 18q1 6 7 5-2-5-7-5M41 18q-1 6-7 5 2-5 7-5M10 29q6-5 10-2-3 5-10 2M38 29q-6-5-10-2 3 5 10 2"/>
    <circle cx="24" cy="31" r="2"/><circle cx="13" cy="33" r="1"/><circle cx="35" cy="33" r="1"/>
  </g>
</svg>`;

function passportContents(sections, family) {
  let position = 0;
  const row = (index) => {
    const section = sections[index];
    const desc = tocDescription(section, section.id);
    return tocLine(index, chapterTitle(section.title), desc, section.locked, {
      position: position++,
      symbol: L.lang === "ru" ? CHAPTER_SYMBOLS.get(section.id) : "",
      hideBadge: family.includes(index),
    });
  };
  // Reorder only the visible contents, keeping original API indices for the reader.
  const indices = sections.map((_, index) => index).filter((index) => !family.includes(index));
  const higherSelf = indices.find((index) => sections[index].id === "drevo_6");
  const mental = indices.find((index) => sections[index].id === "drevo_3");
  if (higherSelf !== undefined && mental !== undefined) {
    indices.splice(indices.indexOf(higherSelf), 1);
    indices.splice(indices.indexOf(mental) + 1, 0, higherSelf);
  }
  const rows = indices.map(row).join("");
  if (!family.length) return rows;
  return `${rows}<section class="family-group" aria-labelledby="family-heading">
    <h3 id="family-heading">${FAMILY_TREE}Род</h3>
    ${family.map(row).join("")}
  </section>`;
}

function familySwitcher(family) {
  if (!family.includes(passportChapter)) return "";
  const names = ["Опора рода", "Задача для рода"];
  return `<nav class="family-switch" aria-label="Род">${family.map((index, i) =>
    index === passportChapter ? `<span aria-current="page">${names[i]}</span>`
      : `<button type="button" data-family-link="${index}">${names[i]}</button>`
  ).join("")}</nav>`;
}

function renderEnergies(slice) {
  const cards = slice?.cards || [];
  if (!cards.length) return "";
  const how = L.lang === "en" ? "Manifestation" : "Проявленность";
  const skew = L.lang === "en" ? "Skew" : "Перекос";
  const practice = L.lang === "en" ? "Practice" : "Практика";
  const rows = cards.map((card) => `<details class="energy-card" name="energies" style="--mark:${escapeHtml(card.color || "")}">
      <summary>
        <span class="energy-label">
          <h3>${escapeHtml(card.title || "")}</h3>
          <p class="energy-sub">${escapeHtml(card.subtitle || "")}</p>
        </span>
      </summary>
      <div class="energy-body">
        ${block(how, card.manifestation)}
        ${block(skew, card.skew)}
        ${block(practice, card.practice)}
      </div>
    </details>`).join("");
  return `<section class="energy-cut"><h2>${escapeHtml(slice.title || "")}</h2><div class="energy-list">${rows}</div></section>`;
}

// Static artwork and icons copied from the approved demo. No demo profile data.
const PORTRAIT_DIVIDER = "<svg viewBox=\"0 0 137 14\" fill=\"none\" aria-hidden=\"true\"><path d=\"M0 7H56M78 7h59\" stroke=\"#e9c97b\" stroke-width=\".75\"/><path d=\"M67 0q.65 6 6.7 7Q67.6 7.7 67 14 66.4 7.7 60.3 7 66.35 6 67 0\" fill=\"#ffe09a\"/><g fill=\"#ffe09a\"><circle cx=\"55.5\" cy=\"7\" r=\"1.5\"/><circle cx=\"78\" cy=\"7\" r=\"1.5\"/></g></svg>";
const PORTRAIT_LIST_ICON = "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" width=\"17\" height=\"17\" stroke=\"currentColor\" stroke-width=\"1.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 5h12M9 12h12M9 19h12\"/><path d=\"M3 5h1M3 12h1M3 19h1\" stroke-width=\"3\"/></svg>";
const PORTRAIT_BOOK_ICON = "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" width=\"17\" height=\"17\" stroke=\"currentColor\" stroke-width=\"1.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 6C9 4 6 3.5 2 4v15c3.8-.8 6.8-.2 10 1.5 3.2-1.7 6.2-2.3 10-1.5V4c-4-.5-7 0-10 2v14\"/></svg>";
const PORTRAIT_CHEVRON = "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" width=\"17\" height=\"17\" stroke=\"currentColor\" stroke-width=\"1.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m5 9 7 7 7-7\"/></svg>";
const PORTRAIT_JUMP_ICON = "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" width=\"19\" height=\"19\" stroke=\"currentColor\" stroke-width=\"1.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m9 5 7 7-7 7\"/></svg>";
const PORTRAIT_THEMES = {
  "talents": {
    "ru": "Таланты и навыки",
    "en": "Talents and skills",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" width=\"23\" height=\"23\" stroke=\"currentColor\" stroke-width=\"1.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2 9 6.2 3.5h11.6L22 9 12 21zM2 9h20M12 21 7.6 9 12 3.5 16.4 9 12 21M6.2 3.5 7.6 9m10.2-5.5L16.4 9\"/></svg>"
  },
  "money": {
    "ru": "Деньги",
    "en": "Money",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" width=\"23\" height=\"23\" stroke=\"currentColor\" stroke-width=\"1.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"8.4\" cy=\"12.5\" rx=\"6\" ry=\"2.5\"/><path d=\"M2.4 12.5v6.2c0 3.3 12 3.3 12 0v-6.2m-12 3.1c0 3.3 12 3.3 12 0M9 8V6c0-3.5 12-3.5 12 0v9.6c0 1.5-2.2 2.3-4.2 2.5M9 6c0 3.3 12 3.3 12 0m0 3.2c0 1.2-1.8 2.2-4.5 2.5M21 12.4c0 1.2-1.8 2.2-4.5 2.5\"/></svg>"
  },
  "relationships": {
    "ru": "Отношения",
    "en": "Relationships",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" width=\"23\" height=\"23\" stroke=\"currentColor\" stroke-width=\"1.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 20.4C9.7 18.6 2.4 14 2.4 8.9 2.4 3.5 9 2.1 12 7c3-4.9 9.6-3.5 9.6 1.9 0 5.1-7.3 9.7-9.6 11.5Z\"/><path d=\"M6 9c.2-1.2.9-1.8 2-1.9\"/></svg>"
  },
  "balance": {
    "ru": "Трудности и баланс",
    "en": "Challenges and balance",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" width=\"23\" height=\"23\" stroke=\"currentColor\" stroke-width=\"1.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 2v18.7M8 21h8M3.5 7C7 7 9.4 5 12 5s5 2 8.5 2M5 7.2l-3.5 8c1.1 3.1 5.9 3.1 7 0L5 7.2ZM1.6 15.2h6.8M19 7.2l-3.5 8c1.1 3.1 5.9 3.1 7 0L19 7.2ZM15.6 15.2h6.8\"/><circle cx=\"12\" cy=\"5\" r=\"1.45\" fill=\"currentColor\"/></svg>"
  },
  "growth": {
    "ru": "Этапы жизни",
    "en": "Life stages",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\" width=\"23\" height=\"23\" stroke=\"currentColor\" stroke-width=\"1.45\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M1.7 18 8.3 7.2l4.1 6.6L16 9l6.3 9H1.7ZM6.1 11l2.3 1.3 2.1-1.4M10 18l2.4-4.2M2 21h20\"/><path d=\"M15.7 1.2c.3 2.6 1.1 3.4 3.5 3.7-2.5.2-3.2 1-3.5 3.1-.3-2.1-1.1-2.9-3.4-3.1 2.3-.2 3.1-1.1 3.4-3.7Z\" fill=\"currentColor\" stroke-width=\".45\"/></svg>"
  }
};
function portraitSections(portrait, text) {
  // Old payloads have only text. Never guess a missing theme or drop a word.
  const blocks = portrait?.sections;
  const order = ["intro", ...Object.keys(PORTRAIT_THEMES)];
  if (!Array.isArray(blocks) || !blocks.length) return null;
  let last = -1;
  for (const block of blocks) {
    const index = order.indexOf(block?.id);
    if (index <= last || typeof block?.text !== "string" || !block.text.trim()) return null;
    last = index;
  }
  return blocks.map((block) => block.text).join("\n\n") === text ? blocks : null;
}
function portraitIntro(text) {
  const identity = text.match(/^([^\n()]+\(\d{2}\.\d{2}\.\d{4}\))/u)?.[0] || "";
  const rest = text.slice(identity.length);
  const sentenceEnd = rest.search(/[.!?](?:\s|$)/u);
  const firstLength = sentenceEnd === -1 ? rest.length : sentenceEnd + 1;
  const first = rest.slice(0, firstLength);
  const remaining = rest.slice(firstLength);
  return `<p class="intro para portrait-text"><span class="lead">${identity ? `<b>${escapeHtml(identity)}</b>` : ""}${escapeHtml(first)}</span><span class="more">${escapeHtml(remaining)}</span></p>`;
}
function renderPortraitQuick(portrait) {
  if (!String(portrait?.text || "").trim()) return "";
  const label = L.lang === "en" ? "Open portrait" : "Открыть портрет";
  return `<button type="button" id="portrait-quick" aria-controls="passport-portrait"><span class="cameo" aria-hidden="true"></span>${escapeHtml(label)}${PORTRAIT_JUMP_ICON}</button>`;
}
function renderPortrait(portrait) {
  const text = String(portrait?.text || "").trim();
  if (!text) return "";
  const en = L.lang === "en";
  const title = portrait.title || (en ? "Portrait" : "Портрет");
  const blocks = portraitSections(portrait, text);
  const intro = blocks?.find(block => block.id === "intro");
  const topics = blocks?.filter(block => block.id !== "intro") || [];
  const modes = topics.length ? `<div class="modes" role="group" aria-label="${en ? "Reading mode" : "Как читать"}">
    <button type="button" data-portrait-mode="themes" aria-pressed="true">${PORTRAIT_LIST_ICON}${en ? "By topic" : "По темам"}</button><button type="button" data-portrait-mode="full" aria-pressed="false">${PORTRAIT_BOOK_ICON}${en ? "In full" : "Целиком"}</button></div>` : "";
  const cards = topics.map(block => `<details class="portrait-topic" data-portrait-topic="${block.id}">
    <summary>${PORTRAIT_THEMES[block.id].icon}<span>${escapeHtml(PORTRAIT_THEMES[block.id][L.lang] || PORTRAIT_THEMES[block.id].ru)}</span>${PORTRAIT_CHEVRON}</summary><p class="para portrait-text">${escapeHtml(block.text)}</p></details>`).join("");
  return `<article class="portrait" id="passport-portrait" aria-labelledby="portrait-heading">
    <header class="hero"><img src="portrait-hero.svg" alt="" aria-hidden="true"><div class="heading"><p>${en ? "Soul Passport" : "Паспорт души"}</p><h1 id="portrait-heading" tabindex="-1">${escapeHtml(title)}</h1>${PORTRAIT_DIVIDER}</div></header>
    <div class="bodycopy">${blocks ? `${intro ? portraitIntro(intro.text) : ""}${modes}<div class="topics">${cards}</div>` : `<p class="para portrait-text portrait-fallback fallback">${escapeHtml(text)}</p>`}</div>
  </article>`;
}
function bindPortrait() {
  const section = tabPanel.querySelector("#passport-portrait");
  const quick = tabPanel.querySelector("#portrait-quick");
  if (!section || !quick) return;
  quick.addEventListener("click", () => {
    section.querySelector("#portrait-heading")?.focus({ preventScroll: true });
    section.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  const topics = [...section.querySelectorAll(".portrait-topic")];
  let saved = [];
  section.querySelectorAll("[data-portrait-mode]").forEach(button => button.addEventListener("click", () => {
    const full = button.dataset.portraitMode === "full";
    if (section.classList.contains("whole") === full) return;
    if (full) saved = topics.map(topic => topic.open);
    section.classList.toggle("whole", full);
    section.querySelectorAll("[data-portrait-mode]").forEach(mode => mode.setAttribute("aria-pressed", String(mode === button)));
    topics.forEach((topic, index) => {
      topic.open = full || Boolean(saved[index]);
      const summary = topic.querySelector("summary");
      if (full) { summary.setAttribute("aria-disabled", "true"); summary.tabIndex = -1; }
      else { summary.removeAttribute("aria-disabled"); summary.removeAttribute("tabindex"); }
    });
  }));
  topics.forEach(topic => topic.querySelector("summary").addEventListener("click", event => {
    if (section.classList.contains("whole")) event.preventDefault();
  }));
}

function renderPassport() {
  const tab = reading?.tabs?.passport || {};
  const sections = tab.sections || [];
  const synthesis = tab.synthesis || {};
  const contentsLabel = L.lang === "en" ? "Contents" : "Содержание";
  const family = familyChapters(sections);
  if (passportChapter !== null) {
    const body = passportChapter >= sections.length
      ? (synthesis.locked ? lockedCard(synthesis.title, synthesis.teaser) : `<section class="passport-section passport-reader-chapter">
          <h2 class="pair-title" id="passport-reader-heading" tabindex="-1">${escapeHtml(synthesis.title || (L.lang === "en" ? "Summary" : "Итог"))}</h2>
          ${renderPassportReadingCard(synthesis, { hideTitle: true })}
        </section>`)
      : renderSection(sections[passportChapter]);
    return `<button type="button" class="toc-back passport-reader-back" id="toc-back">← ${escapeHtml(contentsLabel)}</button>${familySwitcher(family)}${body}`;
  }
  const rows = passportContents(sections, family);
  const synthesisBody = String(synthesis.manifestation || synthesis.recommendations || synthesis.teaser || "").trim();
  const showSynthesis = Boolean(synthesisBody);
  const closingIndex = sections.length;
  const closingTitle = chapterTitle(synthesis.title) || (L.lang === "en" ? "Summary" : "Итог");
  return `${identityCard()}
    ${renderPortraitQuick(tab.portrait)}
    <div class="toc-head">
      <h2 class="toc-h">${escapeHtml(contentsLabel)}</h2>
      <div class="toc-rule"></div>
    </div>
    <nav class="toc" aria-label="${escapeHtml(contentsLabel)}">${rows}
      ${showSynthesis ? tocLine(closingIndex, closingTitle, tocDescription(synthesis, "synthesis"), synthesis.locked) : ""}
    </nav>
    ${renderEnergies(tab.energies)}
    ${renderPortrait(tab.portrait)}`;
}

function bindMorningNotes(root) {
  (root || document).querySelectorAll(".notify-switch").forEach((button) => {
    if (button.dataset.bound) return;
    button.dataset.bound = "1";
    button.addEventListener("click", () => setMorningNotes(!morningNotesOn()));
  });
}

function bindPassport() {
  bindPortrait();
  tabPanel.querySelectorAll(".profession-list").forEach(bindProfessionList);
  document.getElementById("toc-back")?.addEventListener("click", () => goBack());
  tabPanel.querySelectorAll("[data-chapter], [data-family-link]").forEach((button) => {
    button.addEventListener("click", () => {
      const switching = button.hasAttribute("data-family-link");
      const chapter = Number(button.dataset.familyLink ?? button.dataset.chapter);
      // Switching within the pair still returns to the same spot in Contents.
      if (!switching) passportReturn = { scrollTop: SCREENS.app?.scrollTop || 0, chapter };
      else if (passportReturn) passportReturn.chapter = chapter;
      showTab("passport", { chapter, remember: false });
      if (SCREENS.app) SCREENS.app.scrollTop = 0;
      tabPanel.querySelector("#passport-reader-heading")?.focus({ preventScroll: true });
    });
  });
}

function renderPdf() {
  const pdf = reading?.tabs?.pdf || {};
  const pay = reading?.pay || {};
  if (reading?.free_reading && !pdf.ready) {
    return `<article class="story-card">
      <h2 class="pair-title">Читать в приложении</h2>
      <p>Паспорт открыт полностью. PDF доступен тем, у кого он уже открыт.</p>
    </article>`;
  }
  if (pdf.ready) {
    return `<article class="story-card">
      <h2 class="pair-title">${escapeHtml(pdf.cta_title || L.pdfDownload)}</h2>
      <p>${escapeHtml(L.pdfReady)}</p>
      <p>${escapeHtml(pdf.cta_subtitle || "")}</p>
      <button type="button" class="btn-primary" id="passport-pdf">${escapeHtml(L.pdfDownload)}</button>
      <p id="pdf-status" class="muted"></p>
    </article>`;
  }
  const card = pay.method === "card"
    ? `<p class="pair-k">${escapeHtml(L.payBank)}</p><p>${escapeHtml(pay.bank || "Сбербанк")}</p>
       <p class="pair-k">${escapeHtml(L.payCard)}</p><p class="pay-value">${escapeHtml(pay.card || "")}</p>
       <p class="pair-k">${escapeHtml(L.payRecipient)}</p><p>${escapeHtml(pay.recipient || "")}</p>
       <button type="button" class="btn-primary" id="copy-card">${escapeHtml(L.payCopy)}</button>`
    : `<p>${escapeHtml(L.payStars)}</p>`;
  return `<article class="story-card">
    <h2 class="pair-title">${escapeHtml(pdf.cta_title || L.openFull)}</h2>
    <p class="pay-price">${escapeHtml(pay.price || "")}</p>
    <p>${escapeHtml(pdf.cta_subtitle || L.pdfLocked)}</p>
    ${card}
    <button type="button" class="btn-primary" id="return-bot">${escapeHtml(L.payReturn)}</button>
    <form id="promo-form" class="pair-form">
      <label class="pair-field">${escapeHtml(L.promo)}
        <input id="promo-code" type="text" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="${escapeHtml(L.promoHint)}">
      </label>
      <button type="submit" class="btn-primary">${escapeHtml(L.promoOpen)}</button>
    </form>
    <p id="pdf-status" class="muted"></p>
  </article>`;
}

function renderBrandTab() {
  const profile = contentData?.profile || {};
  const name = splitProfileName(profile.fio);
  const date = splitProfileDate(profile.birth_date);
  return `<form id="brand-form" class="pair-form">
      <h2 class="pair-title">${escapeHtml(L.brandTitle)}</h2>
      <label class="pair-field">${escapeHtml(L.brandName)}
        <input id="brand-name" type="text" placeholder="Паспорт души" autocomplete="off" spellcheck="false">
      </label>
      <label class="pair-field">${escapeHtml(L.brandLaunch)}
        <input id="brand-launch" type="text" placeholder="01.12.2026" autocomplete="off" spellcheck="false">
      </label>
      <fieldset>
        <legend>${escapeHtml(L.brandFounder)}</legend>
        <label class="pair-field">${escapeHtml(L.pairLast)}
          <input id="brand-last" type="text" value="${escapeHtml(name.last)}" autocomplete="off" spellcheck="false">
        </label>
        <label class="pair-field">${escapeHtml(L.pairFirst)}
          <input id="brand-first" type="text" value="${escapeHtml(name.first)}" autocomplete="off" spellcheck="false">
        </label>
        <label class="pair-field">${escapeHtml(L.pairMiddle)}
          <input id="brand-middle" type="text" value="${escapeHtml(name.middle)}" autocomplete="off" spellcheck="false">
        </label>
        <label class="pair-field">${escapeHtml(L.pairDate)}
          <input id="brand-date" type="text" value="${escapeHtml(date)}" placeholder="16.07.2000" autocomplete="off" spellcheck="false">
        </label>
      </fieldset>
      <button type="submit" class="btn-primary">${escapeHtml(L.brandSubmit)}</button>
      <p id="brand-status" class="muted"></p>
      <div id="brand-cards"></div>
    </form>`;
}

function renderBrandCards(report) {
  const root = document.getElementById("brand-cards");
  if (!root) return;
  const launch = report.launch
    ? `<article class="pair-card"><h3>${escapeHtml(L.brandEnergy)}</h3><p>${escapeHtml(report.launch.date || "")}</p><p>${escapeHtml(report.launch.focus || "")}</p></article>`
    : "";
  const synergy = report.founder_synergy
    ? `<article class="pair-card"><h3>${escapeHtml(L.brandSynergy)}</h3><p>${escapeHtml(report.founder_synergy.summary || "")}</p></article>`
    : "";
  root.innerHTML = `
    <article class="pair-card"><h3>${escapeHtml(L.brandPositioning)}</h3><p>${escapeHtml(report.positioning || "")}</p></article>
    <article class="pair-card"><h3>${escapeHtml(L.brandMoney)}</h3><p>${escapeHtml(report.monetization || "")}</p></article>
    <article class="pair-card"><h3>${escapeHtml(L.brandRisks)}</h3><p>${escapeHtml(report.risks || "")}</p></article>
    ${launch}
    ${synergy}`;
}

function bindBrandForm() {
  const form = document.getElementById("brand-form");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.getElementById("brand-status");
    if (status) status.textContent = L.brandWait;
    const read = (id) => document.getElementById(id)?.value.trim() || "";
    const founder = {
      last: read("brand-last"),
      first: read("brand-first"),
      middle: read("brand-middle"),
      date: read("brand-date"),
    };
    const body = { brand_name: read("brand-name"), launch_date: read("brand-launch") };
    if (founder.last && founder.first && founder.date) body.founder = founder;
    try {
      const response = await fetch("/api/brand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok || !data.positioning) {
        if (status) status.textContent = data.error || L.brandError;
        return;
      }
      if (status) status.textContent = "";
      renderBrandCards(data);
    } catch (err) {
      console.error(err);
      if (status) status.textContent = L.brandError;
    }
  });
}

function renderPairTab() {
  const profile = contentData?.profile || {};
  const name = splitProfileName(profile.fio);
  const date = splitProfileDate(profile.birth_date);
  return renderClosenessForm(name, date);
}

const closenessForm = {
  leftLast: "",
  leftFirst: "",
  leftMiddle: "",
  leftFather: "",
  leftDate: "",
  rightLast: "",
  rightFirst: "",
  rightMiddle: "",
  rightFather: "",
  rightDate: "",
  filled: false,
};
let closenessResult = null;
let closenessError = "";

function closenessCopy() {
  if (L.lang === "en") {
    return {
      title: "Spiritual closeness",
      lead: "Last name, first name, patronymic, and date of birth of two people give their personal codes.",
      you: "You",
      them: "The other person",
      father: "Father's name",
      submit: "Compare the codes",
      wait: "Comparing the codes…",
      fail: "Check both names and both dates.",
      personal: "Personal numbers",
      periods: "Matching digits in the same life periods",
      shared: "Shared digits and repeats",
      conclusion: "Conclusion",
      words: "Closeness in words",
      signs: "Signs of spiritual closeness",
      score: "Result",
      of: "of 100",
      none: "No matching digits in the same period.",
      repeats: "repeats",
    };
  }
  return {
    title: "Духовная близость",
    lead: "Фамилия, имя, отчество и дата рождения двух людей дают их личные коды.",
    you: "Вы",
    them: "Второй человек",
    father: "Имя отца",
    submit: "Сравнить коды",
    wait: "Сравниваем коды…",
    fail: "Проверьте оба имени и обе даты.",
    personal: "Личные числа",
    periods: "Совпадающие цифры в одинаковых периодах жизни",
    shared: "Общие цифры и число повторов",
    conclusion: "Итоговый вывод",
    words: "Близость словами",
    signs: "Признаки духовной близости",
    score: "Итог",
    of: "из 100",
    none: "Совпадающих цифр в одном периоде нет.",
    repeats: "повторов",
  };
}

function fillClosenessFromProfile(name, date) {
  if (closenessForm.filled) return;
  closenessForm.leftLast = name.last || "";
  closenessForm.leftFirst = name.first || "";
  closenessForm.leftMiddle = name.middle || "";
  closenessForm.leftDate = date || "";
  closenessForm.filled = true;
}

function renderClosenessForm(name, date) {
  fillClosenessFromProfile(name, date);
  const copy = closenessCopy();
  const field = (id, label, value, placeholder) => `
    <label class="pair-field">${escapeHtml(label)}
      <input id="${id}" type="text" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder || "")}" autocomplete="off" spellcheck="false">
    </label>`;
  return `<form id="closeness-form" class="pair-form">
      <h2 class="pair-title">${escapeHtml(copy.title)}</h2>
      <p class="muted">${escapeHtml(copy.lead)}</p>
      <div class="pair-people">
        <fieldset>
          <legend>${escapeHtml(copy.you)}</legend>
          ${field("c1-last", L.pairLast, closenessForm.leftLast, "")}
          ${field("c1-first", L.pairFirst, closenessForm.leftFirst, "")}
          ${field("c1-middle", L.pairMiddle, closenessForm.leftMiddle, "")}
          ${field("c1-father", copy.father, closenessForm.leftFather, "")}
          ${field("c1-date", L.pairDate, closenessForm.leftDate, "16.07.2000")}
        </fieldset>
        <fieldset>
          <legend>${escapeHtml(copy.them)}</legend>
          ${field("c2-last", L.pairLast, closenessForm.rightLast, "")}
          ${field("c2-first", L.pairFirst, closenessForm.rightFirst, "")}
          ${field("c2-middle", L.pairMiddle, closenessForm.rightMiddle, "")}
          ${field("c2-father", copy.father, closenessForm.rightFather, "")}
          ${field("c2-date", L.pairDate, closenessForm.rightDate, "16.07.2000")}
        </fieldset>
      </div>
      <button type="submit" class="btn-primary">${escapeHtml(copy.submit)}</button>
      <p id="closeness-status" class="muted">${escapeHtml(closenessError)}</p>
      <div id="closeness-result">${renderClosenessResult(closenessResult)}</div>
    </form>`;
}

function renderClosenessResult(result) {
  if (!result) return "";
  const copy = closenessCopy();
  const left = result.left_person || {};
  const right = result.right_person || {};
  const personal = result.personal || {};
  const periods = (result.same_period || []).map((row) => `<article class="pair-card">
      <p class="pair-k">${escapeHtml(row.age || "")} · позиция ${escapeHtml(row.position)}</p>
      <h3>${escapeHtml(row.digit)} · ${escapeHtml(row.task_title || "")}</h3>
      <p>${escapeHtml(copy.repeats)}: ${escapeHtml(row.left_repeats)} и ${escapeHtml(row.right_repeats)}</p>
    </article>`).join("") || `<p class="muted">${escapeHtml(copy.none)}</p>`;
  const shared = (result.shared_digits || []).map((row) => `<p>${escapeHtml(row.digit)} · ${escapeHtml(row.task_title || "")}: ${escapeHtml(row.left_repeats)} и ${escapeHtml(row.right_repeats)}, ${escapeHtml(row.match_kind)}</p>`).join("");
  const signs = (result.signs || []).map((row) => `<article class="pair-card">
      <h3>${escapeHtml(row.title || "")}</h3>
      <p>${escapeHtml(row.text || "")}</p>
    </article>`).join("");
  return `<article class="story-card">
      <p class="pair-k">${escapeHtml(left.last || "")} ${escapeHtml(left.first || "")} ${escapeHtml(left.middle || "")}</p>
      <p class="codes-code">${escapeHtml(left.code || result.left_code || "")}</p>
      <p>${escapeHtml(copy.personal)}: ${escapeHtml(left.personal_number || result.left_personal)} · ${escapeHtml(left.personal_title || "")}</p>
      <p class="pair-k">${escapeHtml(right.last || "")} ${escapeHtml(right.first || "")} ${escapeHtml(right.middle || "")}</p>
      <p class="codes-code">${escapeHtml(right.code || result.right_code || "")}</p>
      <p>${escapeHtml(copy.personal)}: ${escapeHtml(right.personal_number || result.right_personal)} · ${escapeHtml(right.personal_title || "")}</p>
    </article>
    <article class="story-card">
      <p class="pair-k">${escapeHtml(copy.personal)}</p>
      <h3>${escapeHtml(personal.left)} и ${escapeHtml(personal.right)}</h3>
      <p>${escapeHtml(personal.degree || "")}: ${escapeHtml(personal.level || "")}</p>
      <p class="muted">${escapeHtml(result.caption_note || "")}</p>
    </article>
    <article class="story-card">
      <p class="pair-k">${escapeHtml(copy.periods)}</p>
      ${periods}
    </article>
    <article class="story-card">
      <p class="pair-k">${escapeHtml(copy.shared)}</p>
      ${shared}
    </article>
    <article class="story-card">
      <p class="pair-k">${escapeHtml(copy.score)}</p>
      <p class="codes-code">${escapeHtml(result.score)} ${escapeHtml(copy.of)}</p>
      <p>${escapeHtml(result.score_level || "")}</p>
    </article>
    <article class="story-card">
      <p class="pair-k">${escapeHtml(copy.words)}</p>
      <p>${escapeHtml(result.word_result || result.definition || "")}</p>
    </article>
    <article class="story-card">
      <p class="pair-k">${escapeHtml(copy.signs)}</p>
      <p class="muted">${escapeHtml(result.signs_note || "")}</p>
      ${signs}
    </article>
    <article class="story-card">
      <p class="pair-k">${escapeHtml(copy.conclusion)}</p>
      <p>${escapeHtml(result.conclusion || "")}</p>
      <p>${escapeHtml(result.disclaimer || "")}</p>
    </article>`;
}

function readClosenessForm() {
  const read = (id) => document.getElementById(id)?.value.trim() || "";
  closenessForm.leftLast = read("c1-last");
  closenessForm.leftFirst = read("c1-first");
  closenessForm.leftMiddle = read("c1-middle");
  closenessForm.leftFather = read("c1-father");
  closenessForm.leftDate = read("c1-date");
  closenessForm.rightLast = read("c2-last");
  closenessForm.rightFirst = read("c2-first");
  closenessForm.rightMiddle = read("c2-middle");
  closenessForm.rightFather = read("c2-father");
  closenessForm.rightDate = read("c2-date");
}

function bindClosenessForm() {
  const form = document.getElementById("closeness-form");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    readClosenessForm();
    const copy = closenessCopy();
    const status = document.getElementById("closeness-status");
    if (status) status.textContent = copy.wait;
    try {
      const response = await fetch("/api/pair-closeness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          person_1: {
            last: closenessForm.leftLast,
            first: closenessForm.leftFirst,
            middle: closenessForm.leftMiddle,
            father_name: closenessForm.leftFather,
            date: closenessForm.leftDate,
          },
          person_2: {
            last: closenessForm.rightLast,
            first: closenessForm.rightFirst,
            middle: closenessForm.rightMiddle,
            father_name: closenessForm.rightFather,
            date: closenessForm.rightDate,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.personal) {
        closenessResult = null;
        closenessError = data.error || copy.fail;
        if (status) status.textContent = closenessError;
        const root = document.getElementById("closeness-result");
        if (root) root.innerHTML = "";
        return;
      }
      closenessResult = data;
      closenessError = "";
      if (status) status.textContent = "";
      const root = document.getElementById("closeness-result");
      if (root) root.innerHTML = renderClosenessResult(data);
    } catch (err) {
      closenessResult = null;
      closenessError = copy.fail;
      if (status) status.textContent = copy.fail;
    }
  });
}

function fileUrl(path, params) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    query.set(key, String(value));
  });
  return new URL(`${path}?${query.toString()}`, window.location.origin).href;
}

async function downloadBlob(response, filename) {
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function saveServerPdf(url, filename, status, failText) {
  const probe = await fetch(url);
  if (!probe.ok) {
    if (status) status.textContent = failText;
    return;
  }
  const platform = tg?.platform || "";
  const desktopTelegram = platform === "macos" || platform === "tdesktop";
  if (desktopTelegram && typeof tg.openLink === "function") {
    if (status) status.textContent = L.pdfBrowser;
    tg.openLink(url);
    return;
  }
  if (typeof tg?.downloadFile === "function") {
    const saved = await new Promise((resolve) => {
      try {
        if (status) status.textContent = L.pdfSaving;
        tg.downloadFile({ url, file_name: filename }, (ok) => resolve(Boolean(ok)));
      } catch (err) {
        resolve(false);
      }
    });
    if (saved) {
      if (status) status.textContent = "";
      return;
    }
  }
  if (tg && typeof tg.openLink === "function" && tg.initData) {
    if (status) status.textContent = L.pdfBrowser;
    tg.openLink(url);
    return;
  }
  await downloadBlob(probe, filename);
  if (status) status.textContent = "";
}

async function redeemAppPromo(event) {
  event.preventDefault();
  const status = document.getElementById("pdf-status");
  const input = document.getElementById("promo-code");
  if (!Number(effectiveUid)) {
    if (status) status.textContent = L.promoNeed;
    return;
  }
  const profile = contentData?.profile || {};
  try {
    const response = await fetch("/api/miniapp/promo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        promo: input?.value || "",
        user_id: Number(effectiveUid),
        fio: profile.fio,
        date: profile.birth_date,
      }),
    });
    const data = await response.json();
    if (!response.ok || !data.tabs) {
      if (status) status.textContent = data.error || L.promoBad;
      return;
    }
    reading = data;
    showTab("pdf", { remember: false });
  } catch (err) {
    console.error(err);
    if (status) status.textContent = L.promoFail;
  }
}

async function downloadPassport() {
  const status = document.getElementById("pdf-status");
  const profile = contentData?.profile || {};
  const url = fileUrl("/api/miniapp/pdf", {
    fio: profile.fio,
    date: profile.birth_date,
    user_id: Number(effectiveUid) || 0,
  });
  try {
    await saveServerPdf(url, L.lang === "en" ? "Soul_Passport.pdf" : "Паспорт_души.pdf", status, L.pdfFail);
  } catch (err) {
    console.error(err);
    if (status) status.textContent = L.pdfFail;
  }
}

function bindPdfActions() {
  document.getElementById("passport-pdf")?.addEventListener("click", downloadPassport);
  document.getElementById("copy-card")?.addEventListener("click", async () => {
    const status = document.getElementById("pdf-status");
    try {
      await navigator.clipboard.writeText(String(reading?.pay?.card || "").replace(/\s/g, ""));
      if (status) status.textContent = L.payCopied;
    } catch (err) {
      console.error(err);
    }
  });
  document.getElementById("promo-form")?.addEventListener("submit", redeemAppPromo);
  document.getElementById("return-bot")?.addEventListener("click", () => {
    const link = reading?.pay?.bot_url;
    if (link && tg?.openTelegramLink) tg.openTelegramLink(link);
    else if (link) window.open(link, "_blank", "noopener");
  });
  document.getElementById("passport-book-link")?.addEventListener("click", (event) => {
    if (typeof tg?.openTelegramLink === "function") {
      event.preventDefault();
      tg.openTelegramLink(event.currentTarget.href);
    }
  });
}

function renderChancellery() {
  const desk = loadDesk();
  const services = ["passport", "pair", "brand", "pdf"].map((id) => `<button type="button" class="service-tile" data-go="${id}"><b>${escapeHtml(L.tabs[id])}</b><span>${id === "pdf" ? "PDF" : escapeHtml(L.kicker)}</span></button>`).join("");
  const kinds = PETITION_KINDS.map((kind, index) => `<button type="button" class="filter-chip${index === 0 ? " on" : ""}" data-kind="${kind.key}">${escapeHtml(kind.title)}</button>`).join("");
  const petitions = desk.petitions.map((item) => {
    const kind = PETITION_KINDS.find((row) => row.key === item.kind) || PETITION_KINDS[0];
    return `<article class="story-card petition-card">${roundStamp(kind.dept, "Принято")}<div><h3>${escapeHtml(kind.title)}</h3><p>«${escapeHtml(item.text)}»</p></div></article>`;
  }).join("");
  const seals = sealState(desk).map((seal) => `<article class="seal-cell${seal.open ? "" : " is-locked"}">${roundStamp("Печать", seal.genitive)}<h3>${escapeHtml(seal.title)}</h3></article>`).join("");
  return `<h2 class="pair-title">${escapeHtml(L.tabs.chancellery)}</h2>
    <div class="service-grid">${services}</div>
    <form id="petition-form" class="pair-form">
      <div class="filter-row">${kinds}</div>
      <label class="pair-field">${L.lang === "en" ? "Petition" : "Прошение"}
        <textarea id="petition-text" maxlength="400" placeholder="${L.lang === "en" ? "What are you asking for?" : "О чём просите канцелярию?"}"></textarea>
      </label>
      <button type="submit" class="btn-primary">${L.lang === "en" ? "File the petition" : "Подать прошение"}</button>
    </form>
    <div class="petition-list">${petitions}</div>
    <h2 class="pair-title">${L.lang === "en" ? "Soul seals" : "Печати души"}</h2>
    <div class="seal-grid">${seals}</div>`;
}

function renderChronicle() {
  const desk = loadDesk();
  const types = entryTypes();
  const filters = [{ key: "all", label: L.lang === "en" ? "All" : "Все" }, ...types]
    .map((item, index) => `<button type="button" class="filter-chip${index === 0 ? " on" : ""}" data-filter="${item.key}">${escapeHtml(item.label)}</button>`).join("");
  const entries = desk.entries.map((entry) => {
    const kind = types.find((item) => item.key === entry.type) || types[0];
    return `<article class="paper" data-type="${escapeHtml(entry.type)}"><p class="paper-k">${entry.date ? escapeHtml(entry.date) + ' · ' : ''}${escapeHtml(kind.stamp)} · ${escapeHtml(entry.moon || "")}</p><p>${escapeHtml(entry.text)}</p></article>`;
  }).join("");
  return `<h2 class="pair-title">${escapeHtml(L.tabs.chronicle)}</h2>
    ${reading?.free_reading ? '<p class="muted">Записи остаются на этом устройстве и не переносятся между устройствами.</p>' : ""}
    <form id="chronicle-form" class="pair-form">
      <div class="filter-row" id="entry-types">${types.map((item, index) => `<button type="button" class="filter-chip${index === 0 ? " on" : ""}" data-type="${item.key}">${escapeHtml(item.label)}</button>`).join("")}</div>
      <label class="pair-field">${L.lang === "en" ? "Entry" : "Запись"}
        <textarea id="entry-text" maxlength="600" placeholder="${L.lang === "en" ? "A thought, a vow, or gratitude" : "Мысль, обет или благодарность"}"></textarea>
      </label>
      <button type="submit" class="btn-primary">${L.lang === "en" ? "Write it down" : "Записать"}</button>
      <p id="chronicle-save-status" class="muted" role="status"></p>
    </form>
    <div class="filter-row" id="entry-filters">${filters}</div>
    <div id="entry-list" class="paper-list">${entries || `<p class="muted">${L.lang === "en" ? "The chronicle is still empty." : "Летопись пока пуста."}</p>`}</div>`;
}

function renderSky() {
  const cycle = moonCycle();
  const stars = loadDesk().stars.map((star) => `<button type="button" class="sky-star" data-star="${escapeHtml(star.id)}" style="left:${Number(star.x)}%;top:${Number(star.y)}%" aria-label="${escapeHtml(star.name)}"><span>${escapeHtml(star.name)}</span></button>`).join("");
  return `<h2 class="pair-title">${escapeHtml(L.tabs.sky)}</h2>
    <div class="live-row">${moonSvg(cycle, 64)}<p>${escapeHtml(moonPhaseName(cycle))}</p></div>
    <form id="sky-form" class="pair-form">
      <label class="pair-field">${L.lang === "en" ? "Star name" : "Имя звезды"}
        <input id="star-name" type="text" maxlength="24" placeholder="${L.lang === "en" ? "A name to place" : "Имя, которое поставить"}">
      </label>
    </form>
    <p class="muted">${L.lang === "en" ? "Tap the sky to place the star. Tap a star to remove it." : "Коснитесь неба, чтобы поставить звезду. Коснитесь звезды, чтобы убрать её."}</p>
    <div id="sky-canvas" class="sky-canvas">${moonSvg(cycle, 86)}${stars}</div>`;
}

function bindChancellery() {
  document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => showTab(button.dataset.go));
  });
  let kind = PETITION_KINDS[0].key;
  document.querySelectorAll("[data-kind]").forEach((button) => {
    button.addEventListener("click", () => {
      kind = button.dataset.kind;
      document.querySelectorAll("[data-kind]").forEach((item) => item.classList.toggle("on", item === button));
    });
  });
  document.getElementById("petition-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = document.getElementById("petition-text")?.value.trim() || "";
    if (text.length < 2) return;
    const desk = loadDesk();
    desk.petitions.unshift({ id: String(Date.now()), kind, text });
    saveDesk(desk);
    showTab("chancellery");
  });
}

function addChronicleEntry(type, text, date) {
  const desk = loadDesk();
  desk.entries.unshift({ id: String(Date.now()), type, text, moon: moonPhaseName(moonCycle()), date });
  saveDesk(desk);
}

function bindChronicle() {
  let type = ENTRY_TYPES[0].key;
  document.querySelectorAll("#entry-types [data-type]").forEach((button) => {
    button.addEventListener("click", () => {
      type = button.dataset.type;
      document.querySelectorAll("#entry-types [data-type]").forEach((item) => item.classList.toggle("on", item === button));
    });
  });
  document.getElementById("chronicle-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = document.getElementById("entry-text")?.value.trim() || "";
    if (text.length < 2) return;
    try {
      addChronicleEntry(type, text);
    } catch {
      const warning = document.getElementById("chronicle-save-status");
      if (warning) warning.textContent = L.lang === "en" ? "Could not save on this device." : "Не удалось сохранить на этом устройстве.";
      return;
    }
    showTab("chronicle");
  });
  const applyFilter = (filter) => {
    document.querySelectorAll("#entry-list .paper").forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.type !== filter;
    });
  };
  document.querySelectorAll("#entry-filters [data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#entry-filters [data-filter]").forEach((item) => item.classList.toggle("on", item === button));
      applyFilter(button.dataset.filter);
    });
  });
}

function bindSky() {
  const canvas = document.getElementById("sky-canvas");
  canvas?.addEventListener("click", (event) => {
    const star = event.target.closest("[data-star]");
    const desk = loadDesk();
    if (star) {
      desk.stars = desk.stars.filter((item) => item.id !== star.dataset.star);
      saveDesk(desk);
      showTab("sky");
      return;
    }
    const name = document.getElementById("star-name")?.value.trim() || "";
    if (name.length < 1 || desk.stars.length >= 16) return;
    const rect = canvas.getBoundingClientRect();
    desk.stars.push({
      id: String(Date.now()),
      name,
      x: Math.min(92, Math.max(8, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.min(88, Math.max(12, ((event.clientY - rect.top) / rect.height) * 100)),
    });
    saveDesk(desk);
    showTab("sky");
  });
}

function atlasRows(items) {
  return `<div class="atlas-rows">${items.map((item) => `<button type="button" class="atlas-row" data-symptom="${escapeHtml(item.id)}">
      <strong>${escapeHtml(item.title || "")}</strong>
      <span>${escapeHtml(item.matched_hint || item.emotional_root || "")}</span>
    </button>`).join("")}</div>`;
}

function atlasTiles(categories) {
  return `<div class="atlas-tiles">${categories.map((item) => `<button type="button" class="atlas-tile" data-category="${escapeHtml(item.category || "")}">
      <span>${escapeHtml(item.category || "")}</span>
      <b>· ${escapeHtml(item.count)}</b>
    </button>`).join("")}</div>`;
}

function atlasGroupTiles(groups) {
  return `<div class="atlas-tiles">${groups.map((item) => `<button type="button" class="atlas-tile" data-group="${escapeHtml(item.id || "")}">
      <span>${escapeHtml(item.title || "")}</span>
      <b>· ${escapeHtml(item.total)}</b>
    </button>`).join("")}</div>`;
}

function atlasCard(detail) {
  const questions = (detail.reflection_questions || []).map((q) => `<li>${escapeHtml(q)}</li>`).join("");
  return `<button type="button" class="btn-ghost atlas-back" id="atlas-back">← Назад</button>
    <p class="pair-k">${escapeHtml(detail.category || "")}</p>
    <h2 class="atlas-card-title">${escapeHtml(detail.title || "")}</h2>
    <p class="muted atlas-note">Материал для самонаблюдения, не диагноз. При внезапной боли или сдавлении в груди, которые не проходят, или при сильной одышке обратись за экстренной помощью.</p>
    <article class="story-card"><h3>Эмоциональная тема для размышления</h3><p>${escapeHtml(detail.emotional_root || "")}</p></article>
    <article class="story-card"><h3>Внутренний конфликт</h3><p>${escapeHtml(detail.inner_conflict || "")}</p></article>
    <article class="story-card"><h3>Защитный смысл</h3><p>${escapeHtml(detail.protective_meaning || "")}</p></article>
    <article class="story-card"><h3>3 вопроса для саморефлексии</h3><ol class="atlas-questions">${questions}</ol></article>
    <article class="story-card"><h3>Бережный телесный шаг</h3><p>${escapeHtml(detail.body_step || "")}</p></article>
    <p class="muted atlas-note">${escapeHtml(detail.disclaimer || "")}</p>`;
}

function renderAtlas() {
  if (atlas.detailId) return `<div id="atlas-detail"><p class="muted">Открываем карточку…</p></div>`;
  const clearHidden = atlas.q.trim() ? "" : " hidden";
  return `<p class="muted atlas-note">Общая библиотека для самонаблюдения, не инструмент диагностики.</p>
    <div class="atlas-search">
      <input id="atlas-q" type="text" enterkeyhint="search" autocomplete="off" placeholder="Поясница, бессонница, прокрастинация…" value="${escapeHtml(atlas.q)}">
      <button type="button" id="atlas-clear" class="atlas-clear" aria-label="Очистить"${clearHidden}>×</button>
    </div>
    <div id="atlas-stage"></div>`;
}

function atlasCurrentGroup() {
  return (atlas.groups || []).find((item) => item.id === atlas.group) || null;
}

async function paintAtlasAll(ticket) {
  const pane = document.getElementById("atlas-pane");
  if (!pane) return;
  try {
    if (!atlas.groups) {
      const response = await fetch("/api/atlas/groups");
      const data = await response.json();
      if (ticket !== atlasRequest) return;
      atlas.groups = Array.isArray(data) ? data : [];
    }
    const host = document.getElementById("atlas-pane");
    if (ticket !== atlasRequest || !host) return;
    if (!atlas.group) {
      host.innerHTML = atlas.groups.length
        ? atlasGroupTiles(atlas.groups)
        : `<p class="atlas-empty">Разделы сейчас не открылись.</p>`;
      return;
    }
    const group = atlasCurrentGroup();
    const subs = group?.categories || [];
    if (!atlas.category && subs.length > 1) {
      host.innerHTML = `<button type="button" class="btn-ghost atlas-back" data-atlas-up="1">← Назад</button>${atlasTiles(subs)}`;
      return;
    }
    if (!atlas.category && subs.length === 1) atlas.category = subs[0].category || "";
    const response = await fetch("/api/atlas/search?category=" + encodeURIComponent(atlas.category));
    const items = await response.json();
    if (ticket !== atlasRequest) return;
    const list = document.getElementById("atlas-pane");
    if (!list) return;
    list.innerHTML = `<button type="button" class="btn-ghost atlas-back" data-atlas-up="1">← Назад</button>${atlasRows(Array.isArray(items) ? items : [])}`;
  } catch (err) {
    if (ticket !== atlasRequest) return;
    const host = document.getElementById("atlas-pane");
    if (host) host.innerHTML = `<p class="atlas-empty">Список сейчас не открылся.</p>`;
  }
}

async function paintAtlas() {
  const stage = document.getElementById("atlas-stage");
  if (!stage) return;
  const q = atlas.q.trim();
  const ticket = ++atlasRequest;
  if (q) {
    try {
      const response = await fetch("/api/atlas/search?q=" + encodeURIComponent(q));
      const items = await response.json();
      if (ticket !== atlasRequest || atlas.q.trim() !== q) return;
      stage.innerHTML = Array.isArray(items) && items.length
        ? atlasRows(items)
        : `<p class="atlas-empty">Ничего не найдено, попробуйте другое слово (например: спина, сон, тревога)</p>`;
    } catch (err) {
      if (ticket !== atlasRequest) return;
      stage.innerHTML = `<p class="atlas-empty">Поиск сейчас не ответил. Попробуйте ещё раз.</p>`;
    }
    return;
  }
  stage.innerHTML = '<div id="atlas-pane"></div>';
  await paintAtlasAll(ticket);
}

async function openAtlasCard(id) {
  const root = document.getElementById("atlas-detail");
  if (!root) return;
  try {
    const response = await fetch("/api/atlas/symptom/" + encodeURIComponent(id));
    const detail = await response.json();
    if (!response.ok || !detail.title) {
      root.innerHTML = `<button type="button" class="btn-ghost atlas-back" id="atlas-back">← Назад</button><p class="muted">${escapeHtml(detail.error || "Карточка не открылась.")}</p>`;
      return;
    }
    root.innerHTML = atlasCard(detail);
  } catch (err) {
    root.innerHTML = `<button type="button" class="btn-ghost atlas-back" id="atlas-back">← Назад</button><p class="muted">Карточка не открылась.</p>`;
  }
}

function bindAtlas() {
  if (atlas.detailId) {
    openAtlasCard(atlas.detailId);
    return;
  }
  const restore = atlas.restore;
  atlas.restore = null;
  paintAtlas().then(() => {
    if (!restore || activeTab !== "atlas" || atlas.detailId) return;
    if (SCREENS.app) SCREENS.app.scrollTop = restore.scrollTop;
    [...tabPanel.querySelectorAll("[data-symptom]")].find((node) => node.dataset.symptom === restore.id)
      ?.focus({ preventScroll: true });
  });
  const input = document.getElementById("atlas-q");
  input?.addEventListener("input", () => {
    atlas.q = input.value;
    const clear = document.getElementById("atlas-clear");
    if (clear) clear.hidden = !input.value.trim();
    window.clearTimeout(atlasTimer);
    atlasTimer = window.setTimeout(() => paintAtlas(), 200);
  });
}

function returnFromAtlasCard() {
  atlas.detailId = "";
  atlas.restore = atlas.detailReturn;
  atlas.detailReturn = null;
  showTab("atlas", { remember: false });
}

function atlasUp() {
  const group = atlasCurrentGroup();
  if (atlas.category && group && (group.categories || []).length > 1) atlas.category = "";
  else {
    atlas.group = "";
    atlas.category = "";
  }
  paintAtlas();
}

function atlasClick(event) {
  if (activeTab !== "atlas") return;
  if (event.target.closest("#atlas-back")) {
    returnFromAtlasCard();
    return;
  }
  if (atlas.detailId) return;
  if (event.target.closest("#atlas-clear")) {
    atlas.q = "";
    const input = document.getElementById("atlas-q");
    if (input) input.value = "";
    const clear = document.getElementById("atlas-clear");
    if (clear) clear.hidden = true;
    window.clearTimeout(atlasTimer);
    paintAtlas();
    return;
  }
  if (event.target.closest("[data-atlas-up]")) {
    atlasUp();
    return;
  }
  const groupTile = event.target.closest("[data-group]");
  if (groupTile) {
    atlas.group = groupTile.dataset.group || "";
    atlas.category = "";
    paintAtlas();
    return;
  }
  const tile = event.target.closest(".atlas-tile");
  if (tile) {
    atlas.category = tile.dataset.category || "";
    paintAtlas();
    return;
  }
  const hit = event.target.closest("[data-symptom]");
  if (!hit) return;
  atlas.detailId = hit.dataset.symptom || "";
  atlas.detailReturn = { id: atlas.detailId, scrollTop: SCREENS.app?.scrollTop || 0 };
  showTab("atlas", { remember: false });
  if (SCREENS.app) SCREENS.app.scrollTop = 0;
}

function codesCopy() {
  if (L.lang === "en") {
    return {
      title: "Personal codes",
      lead: "Last name, first name, patronymic, and date of birth give a personal code of nine digits.",
      last: "Last name",
      first: "First name",
      middle: "Patronymic",
      father: "Father's name",
      fatherHint: "if a person has no patronymic, the father's name is written.",
      date: "Date of birth",
      submit: "Calculate the code",
      wait: "Calculating the code…",
      fail: "Check the name and the date.",
      personal: "Personal number",
      previous: "Previous last name or first name",
      previousLead: "If personal data changed officially, the calculation is made separately for each name.",
      changeRule: "Name change",
      repeated: "Repeated task, especially important",
      matches: "Matches the main task",
      main: "Main task for the whole life",
    };
  }
  return {
    title: "Личный код",
    lead: "Фамилия, имя, отчество и дата рождения дают личный код из девяти цифр по трём этапам.",
    last: "Фамилия",
    first: "Имя",
    middle: "Отчество",
    father: "Имя отца",
    fatherHint: "если у человека нет отчества, пишется имя отца.",
    date: "Дата рождения",
    submit: "Рассчитать код",
    wait: "Считаем код…",
    fail: "Проверьте имя и дату.",
    personal: "Личное число",
    previous: "Прежние фамилия или имя",
    previousLead: "При официальной смене расчёт делается отдельно на каждый вариант ФИО.",
    changeRule: "Смена фамилии",
    repeated: "Повтор задачи, особая важность",
    matches: "Совпадает с главной задачей",
    main: "Главная задача на всю жизнь",
  };
}

function fillCodesFromProfile() {
  if (codesForm.filled) return;
  const profile = contentData?.profile || {};
  const name = splitProfileName(profile.fio);
  codesForm.last = name.last;
  codesForm.first = name.first;
  codesForm.middle = name.middle;
  codesForm.date = splitProfileDate(profile.birth_date);
  codesForm.filled = true;
}

function codesField(id, label, value, placeholder) {
  return `<label class="pair-field">${escapeHtml(label)}
      <input id="${id}" type="text" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder || "")}" autocomplete="off" spellcheck="false">
    </label>`;
}

function renderCodeStage(stage, { activePosition = null, expanded = false, today = false, timeline = false } = {}) {
  const copy = codesCopy();
  const en = L.lang === "en";
  const label = today ? (en ? "Current life stage" : "Текущий жизненный этап") : (en ? `Stage ${stage.stage}` : `Этап ${stage.stage}`);
  const rows = (stage.positions || []).map((row) => {
    const current = row.position === activePosition;
    const state = timeline ? (row.position < activePosition ? " is-past" : " is-future") : "";
    const marks = [];
    if (row.repeated) marks.push(copy.repeated);
    if (row.matches_personal) marks.push(copy.matches);
    const ageNote = row.age_note ? `, ${row.age_note}` : "";
    return `<details class="code-period${current ? " is-current" : state}"${current && !timeline ? " open" : ""}${current && timeline ? ' aria-current="step"' : ""}>
      <summary>
        <span class="code-period-age">${escapeHtml(row.age || "")}${escapeHtml(ageNote)}${current ? ` · ${en ? "Now" : "Сейчас"}` : ""}</span>
        <span class="code-period-title"><span class="codes-digit">${escapeHtml(row.digit)}</span> ${escapeHtml(row.task_title || "")}</span>
      </summary>
      <div class="code-period-body">
        <p class="pair-k">${escapeHtml(row.block || "")}</p>
        <p class="muted">${escapeHtml(row.origin || "")}</p>
        <p class="codes-task">${escapeHtml(row.task_full || row.task_brief || "")}</p>
        ${marks.length ? `<p class="codes-mark">${escapeHtml(marks.join(". "))}</p>` : ""}
      </div>
    </details>`;
  }).join("");
  if (timeline) {
    return `<section class="code-stage-details life-group">
      <header class="life-stage">
        <small>${label} · ${escapeHtml(stage.ages)}</small>
        <h3>${escapeHtml(stage.title)} <span>${escapeHtml(stage.group)}</span></h3>
        <details class="life-about"><summary>${escapeHtml(stage.block)}</summary>
          <p>${escapeHtml(stage.curator)}</p></details>
      </header>${rows}</section>`;
  }
  return `<details class="code-stage-details${activePosition ? " is-current" : ""}"${expanded ? " open" : ""}>
    <summary class="code-stage-summary">
      <span class="pair-k">${escapeHtml(label)}</span>
      <span class="code-stage-title">${escapeHtml(stage.title || "")}${stage.group && !today ? `<span class="codes-group">${escapeHtml(stage.group)}</span>` : ""}</span>
      <span class="code-stage-range">${escapeHtml(stage.ages || "")}${today ? ` · Сейчас: ${escapeHtml(stage.active_period || "")}` : ""}</span>
    </summary>
    <div class="code-stage-body">
      <p class="pair-k">${escapeHtml(stage.block || "")}</p>
      <p class="muted">${escapeHtml(stage.curator || "")}</p>
      ${rows || (en ? '<p class="muted">To read your personal tasks for this stage, calculate your personal code in the Life stages section.</p>' : '<p class="muted">Чтобы прочитать личные задачи этапа, рассчитай личный код в разделе «Жизненные этапы».</p>')}
    </div>
  </details>`;
}

function renderCodesResult(result) {
  if (!result) return "";
  const copy = codesCopy();
  const current = result.current_stage;
  const timeline = window.folio?.active;
  const stages = timeline ? "" : (result.stages || []).map((stage) => {
    const active = stage.stage === current?.stage;
    return renderCodeStage(stage, { expanded: active, activePosition: active ? current.active_position : null });
  }).join("");
  const previous = result.previous
    ? `<article class="story-card"><p class="pair-k">${escapeHtml(copy.previous)}</p><h3>${escapeHtml(result.previous.code || "")}</h3><p>${escapeHtml(copy.personal)} ${escapeHtml(result.previous.personal_number)} · ${escapeHtml(result.previous.personal_title || "")}</p></article>`
    : "";
  const rule = String(result.surname_change_rule || "").split(/\n\n+/).map((part) => `<p>${escapeHtml(part)}</p>`).join("");
  const description = `<article class="story-card codes-summary">
      <p class="pair-k">${escapeHtml(result.last || "")} ${escapeHtml(result.first || "")} ${escapeHtml(result.middle || result.patronymic_used || "")}</p>
      <p class="codes-code">${escapeHtml(result.code || "")}</p>
      <p class="pair-k">${escapeHtml(copy.personal)}</p>
      <h3>${escapeHtml(result.personal_number)} · ${escapeHtml(result.personal_title || "")}</h3>
      <p class="pair-k">${escapeHtml(copy.main)}</p>
      <p class="codes-task">${escapeHtml(result.personal_full || result.personal_brief || "")}</p>
    </article>
    ${stages}
    ${previous}
    <article class="story-card"><p class="pair-k">${escapeHtml(copy.changeRule)}</p>${rule}</article>`;
  if (!timeline) return description;
  return `${folio.lifeLine(result)}
    <details class="life-meaning"><summary>Личный код и главная задача</summary>${description}</details>`;
}

function renderCodesTab() {
  fillCodesFromProfile();
  const copy = codesCopy();
  const fields = `
      <h2 class="pair-title">${escapeHtml(copy.title)}</h2>
      <p class="muted">${escapeHtml(copy.lead)}</p>
      ${codesField("codes-last", copy.last, codesForm.last, "")}
      ${codesField("codes-first", copy.first, codesForm.first, "")}
      ${codesField("codes-middle", copy.middle, codesForm.middle, "")}
      ${codesField("codes-father", copy.father, codesForm.father, "")}
      <p class="muted codes-hint">${escapeHtml(copy.fatherHint)}</p>
      ${codesField("codes-date", copy.date, codesForm.date, "16.07.2000")}
      <details class="codes-previous"${codesForm.prevLast || codesForm.prevFirst || codesForm.prevMiddle ? " open" : ""}>
        <summary>${escapeHtml(copy.previous)}</summary>
        <div class="codes-previous-fields">
          <p class="muted">${escapeHtml(copy.previousLead)}</p>
          ${codesField("codes-prev-last", copy.last, codesForm.prevLast, "")}
          ${codesField("codes-prev-first", copy.first, codesForm.prevFirst, "")}
          ${codesField("codes-prev-middle", copy.middle, codesForm.prevMiddle, "")}
        </div>
      </details>
      <button type="submit" class="btn-primary">${escapeHtml(copy.submit)}</button>`;
  if (window.folio?.active) {
    if (codesResult && codesDay !== (reading?.tabs?.today?.date || "")) codesResult = null;
    const missing = !canCalculateCodes();
    return `<form id="codes-form" class="pair-form life-form">
      <div class="life-heading">${folio.lifeHeading(codesResult)}</div>
      <details class="data-fold"${missing || codesEdited || codesError ? " open" : ""}>
        <summary class="life-editor">${missing ? "Дополнить данные" : "Уточнить данные"}</summary>
        <div class="pair-form">
          <p class="muted">Уточнения действуют только для этого расчёта. Данные паспорта сохранятся без изменений.</p>
          ${fields}
        </div>
      </details>
      <p id="codes-status" class="muted" role="status">${escapeHtml(codesError)}</p>
      <div id="codes-result" class="life-results">${renderCodesResult(codesResult)}</div>
    </form>`;
  }
  return `<form id="codes-form" class="pair-form">${fields}
      <p id="codes-status" class="muted">${escapeHtml(codesError)}</p>
      <div id="codes-result">${renderCodesResult(codesResult)}</div>
    </form>`;
}

function readCodesForm() {
  const read = (id) => document.getElementById(id)?.value.trim() || "";
  codesForm.last = read("codes-last");
  codesForm.first = read("codes-first");
  codesForm.middle = read("codes-middle");
  codesForm.father = read("codes-father");
  codesForm.date = read("codes-date");
  codesForm.prevLast = read("codes-prev-last");
  codesForm.prevFirst = read("codes-prev-first");
  codesForm.prevMiddle = read("codes-prev-middle");
}

let codesPending = null;
let codesDay = "";
let codesEdited = false;

function canCalculateCodes() {
  const usable = s => !!s && !/^[-—]$/.test(s);
  return usable(codesForm.last) && usable(codesForm.first) &&
    (usable(codesForm.middle) || usable(codesForm.father)) && !!codesForm.date;
}

function bindCodesForm() {
  const form = document.getElementById("codes-form");
  if (!form) return;
  const fold = form.querySelector(".data-fold");
  const status = form.querySelector("#codes-status");
  const submit = form.querySelector("button[type=submit]");
  const copy = codesCopy();

  let revision = 0;
  if (fold) {
    form.addEventListener("input", () => {
      revision++;
      codesEdited = true;
      codesError = status.textContent = "";
      if (codesResult) {
        codesResult = null;
        form.querySelector(".life-heading").replaceChildren();
        form.querySelector("#codes-result").replaceChildren();
      }
      readCodesForm();
    });
    form.addEventListener("click", event => {
      if (!event.target.closest(".life-jump")) return;
      const period = form.querySelector(".code-period.is-current");
      if (!period) return;
      period.open = true;
      period.querySelector("summary").focus({preventScroll:true});
      period.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
    });
  }

  async function calculate(automatic) {
    const submitted = revision;
    readCodesForm();
    const body = {
      last: codesForm.last, first: codesForm.first, middle: codesForm.middle,
      father_name: codesForm.father, date: codesForm.date,
    };
    if (codesForm.prevLast || codesForm.prevFirst || codesForm.prevMiddle) {
      body.previous = {last: codesForm.prevLast, first: codesForm.prevFirst, middle: codesForm.prevMiddle};
    }
    const day = reading?.tabs?.today?.date || "";
    const json = JSON.stringify(body);
    status.textContent = automatic ? "Собираем хронологию…" : copy.wait;
    submit.disabled = true;
    // Reuse an in-flight calculation if the user returns before it completes.
    if (!codesPending || codesPending.json !== json || codesPending.day !== day) {
      const request = fetch("/api/codes", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: json,
      }).then(async response => {
        const data = await response.json();
        return response.ok && data.code ? data : {error: data.error || copy.fail};
      });
      codesPending = {json, day, request};
    }
    const pending = codesPending;
    let data;
    try {
      data = await pending.request;
    } catch {
      data = {error: L.lang === "ru" ? "Не удалось получить расчёт. Попробуй ещё раз." : copy.fail};
    } finally {
      if (codesPending === pending) codesPending = null;
    }
    if (!form.isConnected) return;
    submit.disabled = false;
    if (submitted !== revision) return;
    if (data.error) {
      status.textContent = codesError = data.error;
      if (fold) fold.open = true;
      return;
    }
    codesResult = data;
    codesDay = day;
    codesError = status.textContent = "";
    form.querySelector("#codes-result").innerHTML = renderCodesResult(data);
    if (fold) {
      form.querySelector(".life-heading").innerHTML = folio.lifeHeading(data);
      if (form.isConnected && activeTab === "codes") window.diary?.mountBridge?.("codes");
      form.querySelector(".life-editor").textContent = "Уточнить данные";
      if (!automatic) {
        codesEdited = false;
        fold.open = false;
        SCREENS.app.scrollTop = 0;
      }
    }
  }
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if (!submit.disabled) calculate(false);
  });
  if (fold && !codesResult && !codesEdited && !codesError && canCalculateCodes()) calculate(true);
}

function renderTab(id) {
  const today = reading?.tabs?.today;
  const todayReady = id === "today" && (today?.life_stage || (today?.cards || []).length > 0);
  if (id === "codes") return renderCodesTab();
  if (id === "atlas") return renderAtlas();
  if (id === "pair") return renderPairTab();
  const openFreeTab = reading?.free_reading && (id === "chronicle" || id === "pdf");
  if (reading?.foundation_only && id !== "passport" && !todayReady && !openFreeTab) {
    const title = L.tabs[id] || "";
    const note = L.lang === "en"
      ? "This section is off for now. The passport is the basis."
      : "Этот раздел пока выключен. Основа сейчас — паспорт.";
    return `<article class="story-card"><h2 class="pair-title">${escapeHtml(title)}</h2><p>${escapeHtml(note)}</p></article>`;
  }
  if (id === "today") return renderToday();
  if (id === "passport") return renderPassport();
  if (id === "pair") return renderPairTab();
  if (id === "brand") return renderBrandTab();
  if (id === "chancellery") return renderChancellery();
  if (id === "chronicle") return renderChronicle();
  if (id === "sky") return renderSky();
  return renderPdf();
}

function showTab(id, options = {}) {
  const next = visibleTabs().includes(id) ? id : "today";
  const nextChapter = next === "passport"
    ? (Object.prototype.hasOwnProperty.call(options, "chapter") ? options.chapter : passportChapter)
    : null;
  window.folio?.turn(next, nextChapter);
  if (activeTab !== next) {
    passportReturn = null;
    if (activeTab === "atlas") {
      atlas.detailId = "";
      atlas.detailReturn = null;
      atlas.restore = null;
    }
  }
  passportChapter = next === "passport" ? nextChapter : null;
  activeTab = next;
  // Keep the same buttons while switching leaves so both tabs can slide.
  const ids = visibleTabs();
  if (window.folio?.active && tabBar.children.length === ids.length &&
      ids.every((key, i) => tabBar.children[i].dataset.tab === key)) {
    for (const btn of tabBar.children) btn.classList.toggle("active", btn.dataset.tab === activeTab);
  } else {
    tabBar.innerHTML = ids.map((tabId) => `<button type="button" class="tab-btn${tabId === activeTab ? " active" : ""}" data-tab="${tabId}" role="tab" style="--mark:${TAB_COLOR[tabId]}"><span class="tab-icon">${TAB_ICON[tabId]}</span><span class="tab-label">${escapeHtml(L.tabs[tabId])}</span></button>`).join("");
    tabBar.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => selectPrimaryTab(btn.dataset.tab));
    });
  }
  tabPanel.innerHTML = renderTab(activeTab);
  if (activeTab === "today") {
    bindMorningNotes();
    if (window.folio?.active) window.dayLeaf?.bind();
  }
  if (activeTab === "passport") bindPassport();
  if (activeTab === "codes") bindCodesForm();
  if (activeTab === "atlas") bindAtlas();
  if (activeTab === "pair") {
    bindClosenessForm();
  }
  if (activeTab === "brand") bindBrandForm();
  if (activeTab === "pdf") bindPdfActions();
  if (activeTab === "chancellery") bindChancellery();
  if (activeTab === "chronicle") bindChronicle();
  if (activeTab === "sky") bindSky();
  const headerTitle = document.querySelector(".app-header-title");
  if (headerTitle) headerTitle.textContent = L.tabs[activeTab] || L.title;
  const headerCopy = document.querySelector(".app-header-copy");
  if (headerCopy) headerCopy.hidden = activeTab === "passport";
  if (SCREENS.app) SCREENS.app.dataset.activeTab = activeTab;
  // The four folio bookmarks are fixed and always visible. Scrolling one
  // into view forces a layout before the title, engraving and diary exist.
  if (!window.folio?.active) {
    tabBar.querySelector(".tab-btn.active")?.scrollIntoView({ inline: "center", block: "nearest" });
    tabPanel.scrollTop = 0;
  }
  window.folio?.page();
  if (window.folio?.active) window.diary?.mount(activeTab);
  syncTelegramBack();
}

function coverCard(id) {
  const hints = L.lang === "en"
    ? { today: "Your focus for the day", atlas: "Psychosomatics", pair: "About your relationship", brand: "About your project" }
    : { today: "Твой фокус дня", pair: "О ваших отношениях", brand: "О твоём проекте" };
  const hint = hints[id] ? `<small>${escapeHtml(hints[id])}</small>` : "";
  return `<button type="button" class="cover-section" data-open="${id}" style="--mark:${TAB_COLOR[id]}"><span class="tab-icon">${TAB_ICON[id]}</span><span class="cover-copy"><b>${escapeHtml(L.tabs[id])}</b>${hint}</span></button>`;
}

function renderCoverToday() {
  const panel = document.getElementById("cover-today");
  if (!panel) return;
  const today = reading?.tabs?.today || {};
  const day = (today.cards || []).find((row) => row.horizon === "Личный день" || row.horizon === "Day");
  panel.innerHTML = `<button type="button" class="cover-today-card">
    <span class="cover-today-symbol" aria-hidden="true">${TAB_ICON.today}</span>
    <span class="cover-today-copy">
      <span class="cover-eyebrow">${escapeHtml(L.coverToday)}</span>
      ${day?.period ? `<span class="cover-today-date">${escapeHtml(day.period)}</span>` : ""}
      <span class="cover-today-focus">${escapeHtml(day?.focus || L.coverTodayFallback)}</span>
      <span class="cover-today-link">${escapeHtml(L.coverMore)}</span>
    </span>
  </button>`;
  panel.querySelector("button")?.addEventListener("click", () => enterSection("today"));
}

function renderCover() {
  const profile = contentData?.profile || {};
  const meta = reading?.meta || {};
  coverName.textContent = meta.full_fio || (profile.fio && profile.fio !== "—" ? profile.fio : L.fallbackName);
  coverDate.textContent = meta.dob || splitProfileDate(profile.birth_date);
  document.getElementById("cover-document").innerHTML = identityCard({ isCover: true });
  window.folio?.cover();
  renderCoverToday();
  const notes = document.getElementById("cover-notes");
  if (notes) {
    notes.hidden = !!window.folio?.hasBells;
    notes.innerHTML = notes.hidden ? "" : morningNotesRow();
    bindMorningNotes(notes);
  }
  const menu = document.getElementById("cover-sections");
  if (!menu) return;
  const sections = visibleTabs().filter((id) => id !== "passport" && id !== "today");
  menu.innerHTML = `<p class="cover-group">${escapeHtml(L.explore)}</p><div class="cover-grid">${sections.map(coverCard).join("")}</div>`;
  menu.querySelectorAll("[data-open]").forEach((button) => {
    button.addEventListener("click", () => enterSection(button.dataset.open));
  });
}

async function loadIdentity() {
  effectiveUid = uidParam || tgUserId;
  if (dataParam) {
    contentData = JSON.parse(decodeURIComponent(dataParam));
    return true;
  }
  if (!effectiveUid) {
    showError(L.openFromChat);
    return false;
  }
  const response = await fetch(`data/${effectiveUid}`, {
    method: "GET",
    headers: telegramHeaders(),
  });
  if (!response.ok) {
    showError(L.noData);
    return false;
  }
  contentData = await response.json();
  return true;
}

async function loadReading() {
  const profile = contentData?.profile || {};
  const response = await fetch("/api/miniapp/passport", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fio: profile.fio,
      date: profile.birth_date,
      user_id: Number(effectiveUid) || 0,
      is_paid: false,
    }),
  });
  const data = await response.json();
  if (!response.ok || !data.tabs) {
    showError(data.error || L.genericError);
    return false;
  }
  reading = data;
  return true;
}

async function shouldShowCeremony() {
  const preview = params.get("ceremony") === "preview";
  if (!window.folio?.active || (!preview && !contentData?.issue_pending) || dataParam ||
      !tgUserId || tgUserId !== effectiveUid || !tg?.initData ||
      !window.HTMLDialogElement?.prototype.showModal) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(`data/${effectiveUid}/issue${preview ? "?preview=1" : ""}`, {
      method: "POST", headers: telegramHeaders(), signal: controller.signal,
    });
    if (!response.ok) return false;
    const result = await response.json();
    if (!preview) return result.first === true;
    if (result.preview !== true) return false;
    // Reloading the open Mini App should return to the normal cover.
    const url = new URL(location.href);
    url.searchParams.delete("ceremony");
    history.replaceState(history.state, "", url);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function init() {
  applyLocale(location.hostname.startsWith("ps-") ? "en" : "ru");
  try {
    const ready = await loadIdentity();
    if (!ready) return;
  } catch (err) {
    console.error(err);
    showError(L.loadError);
    return;
  }
  applyLocale(contentData?.locale || (location.hostname.startsWith("ps-") ? "en" : "ru"));
  try {
    const ready = await loadReading();
    if (!ready) return;
  } catch (err) {
    console.error(err);
    showError(L.genericError);
    return;
  }
  window.folio?.setup();
  renderCover();
  scheduleAppDay();
  const startTab = params.get("tab");
  if (await shouldShowCeremony()) {
    showScreen("cover");
    folio.issue();
  } else if (startTab && visibleTabs().includes(startTab)) enterSection(startTab);
  else showScreen("cover");
  if (window.folio?.active && startTab === "today" && params.get("diary") === "1") window.diary?.open();
  openPassportBtn?.addEventListener("click", () => playBookOpen("passport"));
  backCoverBtn?.addEventListener("click", () => goBack());
  tg?.BackButton?.onClick(goBack);
  tabPanel.addEventListener("click", (event) => {
    if (event.target.closest(".open-full")) { if (window.folio?.active) folio.switchMode(false, false); showTab("pdf"); }
    atlasClick(event);
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
