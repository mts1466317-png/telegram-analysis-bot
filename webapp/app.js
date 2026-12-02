const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

const UI = {
  ru: {
    lang: "ru",
    title: "Паспорт Души",
    loading: "Загружаем ваш паспорт…",
    errorTitle: "Разбор недоступен",
    open: "Открыть паспорт",
    back: "Назад",
    coverLine: "Твой ритм на сегодня уже собран. Дальше — повествование, без формул и чужих имён.",
    openFromChat: "Откройте мини-приложение из чата с ботом после расчёта.",
    noData: "Данные пока недоступны. Сначала пройдите расчёт в боте.",
    loadError: "Ошибка загрузки данных.",
    genericError: "Разбор сейчас не собрался.",
    fallbackName: "Ваш паспорт",
    tabs: { today: "Сегодня", passport: "Паспорт", pair: "Пара", brand: "Бренд", pdf: "PDF" },
    how: "Как проявляется",
    risks: "Риски",
    advice: "Рекомендации",
    work: "Профессии",
    openFull: "Открыть полный доступ",
    pairTitle: "Совместимость пары",
    pairYou: "Вы",
    pairThem: "Второй человек",
    pairLast: "Фамилия",
    pairFirst: "Имя",
    pairMiddle: "Отчество",
    pairDate: "Дата рождения",
    pairSubmit: "Собрать разбор",
    pairShare: "Поделиться разбором пары",
    pairPdf: "Скачать PDF-разбор пары",
    pairWait: "Собираем разбор…",
    pairError: "Проверьте оба имени и обе даты.",
    pairCopied: "Текст разбора скопирован.",
    pairPdfLocked: "PDF-разбор пары открывается вместе с полным Паспортом Души.",
    pdfSaving: "Подтвердите сохранение файла в Telegram.",
    pdfBrowser: "PDF открыт в браузере. Сохраните его оттуда.",
    pairAxes: { path: "Путь", emotional: "Эмоциональный резонанс", daily: "Быт и опора" },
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
    pdfReady: "Полный документ уже ваш. Его можно забрать файлом.",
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
  },
  en: {
    lang: "en",
    title: "Soul Passport",
    loading: "Loading your passport…",
    errorTitle: "Reading unavailable",
    open: "Open the passport",
    back: "Back",
    coverLine: "Today's rhythm is already here. What follows is a narrative, without formulas or borrowed names.",
    openFromChat: "Open the mini app from the bot chat after your calculation.",
    noData: "No reading yet. Finish the calculation in the bot first.",
    loadError: "Could not load the data.",
    genericError: "The reading could not be assembled.",
    fallbackName: "Your passport",
    tabs: { today: "Today", passport: "Passport", pair: "Pair", brand: "Brand", pdf: "PDF" },
    how: "How it shows up",
    risks: "Risks",
    advice: "Recommendations",
    work: "Professions",
    openFull: "Open full access",
    pairTitle: "Pair compatibility",
    pairYou: "You",
    pairThem: "The other person",
    pairLast: "Last name",
    pairFirst: "First name",
    pairMiddle: "Middle name",
    pairDate: "Date of birth",
    pairSubmit: "Assemble the reading",
    pairShare: "Share the pair reading",
    pairPdf: "Download the pair PDF",
    pairWait: "Assembling the reading…",
    pairError: "Check both names and both dates.",
    pairCopied: "The reading text is copied.",
    pairPdfLocked: "The pair PDF opens together with the full Soul Passport.",
    pdfSaving: "Confirm the download in Telegram.",
    pdfBrowser: "The PDF is open in the browser. Save it from there.",
    pairAxes: { path: "Path", emotional: "Emotional resonance", daily: "Home and support" },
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
const coverSummary = document.getElementById("cover-summary");
const errorText = document.getElementById("error-text");
const tabBar = document.getElementById("tab-bar");
const tabPanel = document.getElementById("tab-panel");
const openPassportBtn = document.getElementById("open-passport-btn");
const backCoverBtn = document.getElementById("back-cover-btn");

const TAB_IDS = ["today", "passport", "pair", "brand", "pdf"];
const TAB_ICON = {
  today: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  passport: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8 8h8M8 12h8M8 16h5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  pair: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="9" r="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="16" cy="9" r="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4.5 18c.6-2.4 2.2-3.6 3.5-3.6s2.9 1.2 3.5 3.6M12.5 18c.6-2.4 2.2-3.6 3.5-3.6s2.9 1.2 3.5 3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  brand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 14.2 9l5.8.4-4.5 3.7 1.4 5.6L12 15.8 7.1 18.7 8.5 13 4 9.4 9.8 9z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  pdf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l5 5V20a1.5 1.5 0 0 1-1.5 1.5h-10.5A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M14 3.8V9h5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
};
let L = UI.ru;
let contentData = null;
let reading = null;
let activeTab = "today";
let effectiveUid = "";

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
  Object.entries(SCREENS).forEach(([key, el]) => {
    if (el) el.classList.toggle("hidden", key !== name);
  });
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
  const coverLabel = document.querySelector(".cover-label");
  if (coverLabel) coverLabel.textContent = L.title;
  const headerTitle = document.querySelector(".app-header-title");
  if (headerTitle) headerTitle.textContent = L.title;
  if (openPassportBtn) openPassportBtn.textContent = L.open;
  if (backCoverBtn) backCoverBtn.setAttribute("aria-label", L.back);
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
  return `<p class="pair-k">${escapeHtml(label)}</p><p>${escapeHtml(value)}</p>`;
}

function lockedCard(title, teaser) {
  return `<article class="story-card is-locked">
    <div class="lock-mark" aria-hidden="true">🔒</div>
    <h3>${escapeHtml(title || "")}</h3>
    <p class="teaser">${escapeHtml(teaser || "")}</p>
    <button type="button" class="btn-primary open-full">${escapeHtml(L.openFull)}</button>
  </article>`;
}

function openCard(card) {
  return `<article class="story-card">
    <h3>${escapeHtml(card.title || "")}</h3>
    ${block(L.how, card.manifestation)}
    ${block(L.risks, card.risks)}
    ${block(L.advice, card.recommendations)}
    ${block(L.work, card.professions)}
  </article>`;
}

function renderToday() {
  const today = reading?.tabs?.today || {};
  const cards = (today.cards || []).map((row) => `<article class="story-card">
      <p class="pair-k">${escapeHtml(row.horizon || "")}</p>
      <h3>${escapeHtml(row.period || "")}</h3>
      <p>${escapeHtml(row.focus || "")}</p>
    </article>`).join("");
  return `<p class="today-date">${escapeHtml(today.date || "")}</p>
    <h2 class="pair-title">${escapeHtml(today.headline || "")}</h2>${cards}`;
}

function resourceLevel(line) {
  const chip = line.chip || "";
  const label = line.level || "";
  if (!chip) return `<p class="pair-k">${escapeHtml(label)}</p>`;
  return `<p class="resource-level" data-level="${escapeHtml(chip)}">${escapeHtml(label)}</p>`;
}

function renderSection(section) {
  if (section.locked) return lockedCard(section.title, section.teaser);
  const cards = (section.cards || []).map((card) => (card.locked ? lockedCard(card.title, card.teaser) : openCard(card))).join("");
  const lead = section.lead ? `<p class="resource-lead">${escapeHtml(section.lead)}</p>` : "";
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
  return `<section class="passport-section"><h2 class="pair-title">${escapeHtml(section.title || "")}</h2>${lead}${cards}${lines}${timeline}${epochs}</section>`;
}

function renderPassport() {
  const tab = reading?.tabs?.passport || {};
  const sections = (tab.sections || []).map(renderSection).join("");
  const synthesis = tab.synthesis || {};
  const closing = synthesis.locked
    ? lockedCard(synthesis.title, synthesis.teaser)
    : openCard(synthesis);
  return `${sections}${closing}`;
}

function renderPdf() {
  const pdf = reading?.tabs?.pdf || {};
  const pay = reading?.pay || {};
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
  const field = (id, label, value, placeholder) => `
    <label class="pair-field">${escapeHtml(label)}
      <input id="${id}" type="text" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" autocomplete="off" spellcheck="false">
    </label>`;
  return `<form id="pair-form" class="pair-form">
      <h2 class="pair-title">${escapeHtml(L.pairTitle)}</h2>
      <div class="pair-people">
        <fieldset>
          <legend>${escapeHtml(L.pairYou)}</legend>
          ${field("p1-last", L.pairLast, name.last, "")}
          ${field("p1-first", L.pairFirst, name.first, "")}
          ${field("p1-middle", L.pairMiddle, name.middle, "")}
          ${field("p1-date", L.pairDate, date, "16.07.2000")}
        </fieldset>
        <fieldset>
          <legend>${escapeHtml(L.pairThem)}</legend>
          ${field("p2-last", L.pairLast, "", "")}
          ${field("p2-first", L.pairFirst, "", "")}
          ${field("p2-middle", L.pairMiddle, "", "")}
          ${field("p2-date", L.pairDate, "", "03.11.1995")}
        </fieldset>
      </div>
      <button type="submit" class="btn-primary">${escapeHtml(L.pairSubmit)}</button>
      <p id="pair-status" class="muted"></p>
      <div id="pair-cards"></div>
    </form>`;
}

function renderPairCards(report) {
  const root = document.getElementById("pair-cards");
  if (!root) return;
  const cards = (report.axes || []).map((axis) => `<article class="pair-card">
      <h3>${escapeHtml(L.pairAxes[axis.id] || axis.title || "")}</h3>
      ${block(L.how, axis.manifestation)}
      ${block(L.risks, axis.risks)}
      ${block(L.advice, axis.recommendations)}
    </article>`).join("");
  root.innerHTML = `${cards}
    <button type="button" id="pair-pdf" class="btn-primary">${escapeHtml(L.pairPdf)}</button>
    <button type="button" id="pair-share" class="btn-primary">${escapeHtml(L.pairShare)}</button>`;
  document.getElementById("pair-pdf")?.addEventListener("click", downloadPairPdf);
  document.getElementById("pair-share")?.addEventListener("click", () => sharePairReport(report));
}

function personFrom(prefix) {
  const read = (id) => document.getElementById(id)?.value.trim() || "";
  return {
    last: read(`${prefix}-last`),
    first: read(`${prefix}-first`),
    middle: read(`${prefix}-middle`),
    date: read(`${prefix}-date`),
  };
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
    if (status) status.textContent = L.pdfSaving;
    tg.downloadFile({ url, file_name: filename }, (ok) => {
      if (status) status.textContent = ok ? "" : failText;
    });
    return;
  }
  if (tg && typeof tg.openLink === "function") {
    if (status) status.textContent = L.pdfBrowser;
    tg.openLink(url);
    return;
  }
  await downloadBlob(probe, filename);
}

async function downloadPairPdf() {
  const status = document.getElementById("pair-status");
  const first = personFrom("p1");
  const second = personFrom("p2");
  const url = fileUrl("/api/compatibility/pdf", {
    user_id: Number(effectiveUid) || 0,
    p1_last: first.last,
    p1_first: first.first,
    p1_middle: first.middle,
    p1_date: first.date,
    p2_last: second.last,
    p2_first: second.first,
    p2_middle: second.middle,
    p2_date: second.date,
  });
  try {
    await saveServerPdf(url, "Совместимость_пары.pdf", status, L.pairPdfLocked);
  } catch (err) {
    console.error(err);
    if (status) status.textContent = L.pairError;
  }
}

async function sharePairReport(report) {
  const text = report.share_text || report.share_summary || "";
  const link = report.bot_url || reading?.pay?.bot_url || "";
  if (tg?.openTelegramLink && link) {
    tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(report.share_summary || text)}`);
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    const status = document.getElementById("pair-status");
    if (status) status.textContent = L.pairCopied;
  } catch (err) {
    console.error(err);
  }
}

function bindPairForm() {
  const form = document.getElementById("pair-form");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.getElementById("pair-status");
    if (status) status.textContent = L.pairWait;
    try {
      const response = await fetch("/api/compatibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ person_1: personFrom("p1"), person_2: personFrom("p2") }),
      });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data.axes) || data.axes.length < 3) {
        if (status) status.textContent = data.error || L.pairError;
        return;
      }
      if (status) status.textContent = "";
      renderPairCards(data);
    } catch (err) {
      console.error(err);
      if (status) status.textContent = L.pairError;
    }
  });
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
    await saveServerPdf(url, "Паспорт_души.pdf", status, L.pdfFail);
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
  document.getElementById("return-bot")?.addEventListener("click", () => {
    const link = reading?.pay?.bot_url;
    if (link && tg?.openTelegramLink) tg.openTelegramLink(link);
    else if (link) window.open(link, "_blank", "noopener");
  });
}

function renderTab(id) {
  if (id === "today") return renderToday();
  if (id === "passport") return renderPassport();
  if (id === "pair") return renderPairTab();
  if (id === "brand") return renderBrandTab();
  return renderPdf();
}

function showTab(id) {
  activeTab = TAB_IDS.includes(id) ? id : "today";
  tabBar.innerHTML = TAB_IDS.map((tabId) => `<button type="button" class="tab-btn${tabId === activeTab ? " active" : ""}" data-tab="${tabId}" role="tab"><span class="tab-icon">${TAB_ICON[tabId]}</span><span class="tab-label">${escapeHtml(L.tabs[tabId])}</span></button>`).join("");
  tabBar.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => showTab(btn.dataset.tab));
  });
  tabPanel.innerHTML = renderTab(activeTab);
  if (activeTab === "pair") bindPairForm();
  if (activeTab === "brand") bindBrandForm();
  if (activeTab === "pdf") bindPdfActions();
  tabPanel.scrollTop = 0;
}

function renderCover() {
  const profile = contentData?.profile || {};
  const meta = reading?.meta || {};
  coverName.textContent = meta.full_fio || (profile.fio && profile.fio !== "—" ? profile.fio : L.fallbackName);
  coverDate.textContent = meta.dob || splitProfileDate(profile.birth_date);
  coverSummary.textContent = L.coverLine;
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
  const response = await fetch(`data/${effectiveUid}`, { method: "GET" });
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
  renderCover();
  showScreen("cover");
  openPassportBtn?.addEventListener("click", () => {
    showScreen("app");
    showTab("today");
  });
  backCoverBtn?.addEventListener("click", () => showScreen("cover"));
  tabPanel.addEventListener("click", (event) => {
    if (event.target.closest(".open-full")) showTab("pdf");
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
