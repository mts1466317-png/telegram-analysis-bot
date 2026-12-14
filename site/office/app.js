"use strict";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const TAU = Math.PI * 2;
const pad = (n, l = 2) => String(n).padStart(l, "0");
const MASTERS = new Set([11, 22, 33, 44, 55, 66, 77, 88, 99]);
const KEY = "souloffice.v1";
const PRICE = "3 333 ₽";
const BOT_URL = "https://t.me/GodStatistics_bot";
const OFFICE = window.OFFICE || { locale: "ru", pay: "card", price: PRICE, botUrl: BOT_URL };
const EN = OFFICE.locale === "en";
function tr(ru, en) { return EN ? en : ru; }

const LETTER_RU = { 1: "АИСЪ", 2: "БЙТЫ", 3: "ВКУЬ", 4: "ГЛФЭ", 5: "ДМХЮ", 6: "ЕНЦЯ", 7: "ЁОЧ", 8: "ЖПШ", 9: "ЗРЩ" };
const LETTER_EN = { 1: "AJS", 2: "BKT", 3: "CLU", 4: "DMV", 5: "ENW", 6: "FOX", 7: "GPY", 8: "HQZ", 9: "IR" };

function mapOf(groups) {
  const m = {};
  Object.entries(groups).forEach(([n, letters]) => {
    for (const ch of letters) m[ch] = Number(n);
  });
  return m;
}
const RU_MAP = mapOf(LETTER_RU);
const EN_MAP = mapOf(LETTER_EN);

const MONTHS = EN
  ? ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  : ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];

const SPHERES = [
  { id: "physical", title: tr("Физическое тело", "Physical body"), about: tr("Качества, из которых складывается здоровье и отклик тела.", "The qualities that make up health and the body's response."), sub: tr("Σ всех букв ФИО + день", "Σ of the whole name + day"), color: "#f0b429" },
  { id: "astral", title: tr("Астральное тело", "Astral body"), about: tr("Качества, из которых складываются чувства и эмоции.", "The qualities that make up feeling and emotion."), sub: tr("Σ имени + месяц", "Σ of the first name + month"), color: "#47a8e1" },
  { id: "mental", title: tr("Ментальное тело", "Mental body"), about: tr("Как складываются мысли, картина мира и интуитивные представления.", "How thought, worldview, and intuitive pictures are assembled."), sub: tr("Σ фамилии + год", "Σ of the surname + year"), color: "#b347e1" },
  { id: "life", title: tr("Жизненная задача", "Life task"), about: tr("Качества, которые предстоит приобрести в этом воплощении.", "Qualities to be acquired in this incarnation."), sub: tr("день + месяц + год", "day + month + year"), color: "#e14c47" },
  { id: "egregor", title: tr("Родовой эгрегор", "Ancestral egregor"), about: tr("Настрой рода. Через него легче идти к жизненной задаче.", "The set of the lineage. The life task is easier to walk through it."), sub: tr("Σ всех букв ФИО", "Σ of the whole name"), color: "#47e1b3" },
  { id: "higher", title: tr("Высшее Я", "Higher Self"), about: tr("Качества, уже наработанные в прошлых воплощениях.", "Qualities already earned in previous incarnations."), sub: tr("Σ ФИО + сумма цифр даты", "Σ of the name + the digits of the date"), color: "#4c47e1" },
  { id: "program", title: tr("Родовая программа", "Ancestral program"), about: tr("Задача рода: чем воплощение возмещает затраты родового эгрегора.", "The lineage's task: how this incarnation repays the ancestral egregor."), sub: tr("ментальное + эгрегор", "mental + egregor"), color: "#e147a8" },
  { id: "social", title: tr("Социальная задача", "Social task"), about: tr("Чего от человека ждут земные эгрегоры в этом воплощении.", "What the earthly egregors expect of the person in this incarnation."), sub: tr("астральное + жизненная", "astral + life"), color: "#47e14c" },
  { id: "combo", title: tr("Сочетание задач", "Combination of tasks"), about: tr("Жизненная и социальная задачи, взятые вместе. Их собственные тексты от этого не меняются.", "The life task and the social task taken together. Their own texts do not change because of this."), sub: tr("социальная + жизненная", "social + life"), color: "#a8e147" },
];
const FREE = new Set(["physical", "life", "higher", "social"]);
const CARD_PRETTY = "2202 2089 7358 7430";
const CARD_RAW = "2202208973587430";
const RECIPIENT = "Егор Малеев";

function reduceNumber(n) {
  n = Math.abs(Math.round(Number(n) || 0));
  // Мастер-числа на паузе: свёртка идёт до одной цифры, формулы сложения те же.
  while (n > 9) {
    n = String(n).split("").reduce((a, d) => a + Number(d), 0);
  }
  return n;
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function scriptOf(text) {
  let ru = false;
  let en = false;
  for (const ch of String(text).toUpperCase()) {
    if (RU_MAP[ch] || ch === "Ё") ru = true;
    else if (EN_MAP[ch]) en = true;
  }
  if (ru && en) return "mixed";
  if (en) return "en";
  return "ru";
}

function lettersOf(text, mode) {
  const map = mode === "en" ? EN_MAP : RU_MAP;
  const items = [];
  for (const ch of String(text)) {
    const u = ch.toUpperCase();
    if (map[u]) items.push({ ch: u, v: map[u] });
  }
  return items;
}

function sumItems(items) {
  return items.reduce((a, it) => a + it.v, 0);
}

function validDate(d, m, y) {
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function compute(inp) {
  const last = String(inp.last || "").trim();
  const first = String(inp.first || "").trim();
  const middle = String(inp.middle || "").trim();
  const mode = scriptOf(`${last} ${first} ${middle}`);
  if (mode === "mixed") return { error: "mixed" };
  const day = Number(inp.d);
  const month = Number(inp.m);
  const year = Number(inp.y);
  if (!validDate(day, month, year)) return { error: "date" };
  const parts = [
    { key: "surname", label: tr("Фамилия", "Surname"), text: last },
    { key: "name", label: tr("Имя", "First name"), text: first },
    { key: "patronymic", label: tr("Отчество", "Middle name"), text: middle },
  ].map((p) => {
    const items = lettersOf(p.text, mode);
    return { ...p, items, sum: sumItems(items) };
  });
  const fio = parts.reduce((a, p) => a + p.sum, 0);
  const dateStr = `${pad(day)}.${pad(month)}.${year}`;
  const dateDigits = dateStr.replace(/\D/g, "").split("").reduce((a, d) => a + Number(d), 0);
  const physical = reduceNumber(fio + day);
  const astral = reduceNumber(parts[1].sum + month);
  const mental = reduceNumber(parts[0].sum + year);
  const life = reduceNumber(day + month + year);
  const egregor = reduceNumber(fio);
  const higher = reduceNumber(fio + dateDigits);
  const program = reduceNumber(mental + egregor);
  const social = reduceNumber(astral + life);
  const combo = reduceNumber(social + life);
  const today = new Date();
  let age = today.getFullYear() - year;
  if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) age -= 1;
  if (age < 0) age = 0;
  const cycle = Math.floor(age / 7) + 1;
  const cycleEnergy = reduceNumber(life + cycle);
  const nums = { physical, astral, mental, life, egregor, higher, program, social, combo };
  return {
    last, first, middle,
    full: [last, first, middle].filter(Boolean).join(" "),
    day, month, year, dateStr, dateDigits, mode, parts, fio, age,
    cycle, cycleStart: (cycle - 1) * 7, cycleEnd: cycle * 7 - 1, cycleEnergy,
    nums,
  };
}

function cyclesOf(profile, count = 12) {
  const rows = [];
  for (let n = 1; n <= count; n++) {
    rows.push({
      n,
      start: (n - 1) * 7,
      end: n * 7 - 1,
      energy: reduceNumber(profile.nums.life + n),
      current: n === profile.cycle,
    });
  }
  return rows;
}

let CONTENT = null;
let state = { profile: null, paid: false, accessCode: null, sound: false, waitlist: null };
let accessTimer = null;
let V = null;
let reading = null;
let readingError = "";
let readingTab = "today";
let passportChapter = null;
let bookOpening = false;
const READING_TABS = EN
  ? ["today", "passport", "codes", "pair", "brand", "pdf"]
  : ["today", "passport", "codes", "atlas", "pair", "brand", "pdf"];
const codesForm = { last: "", first: "", middle: "", father: "", date: "", prevLast: "", prevFirst: "", prevMiddle: "", filled: false };
let codesResult = null;
let codesError = "";
const atlas = { q: "", pane: "mine", group: "", category: "", detailId: "", focus: null, focusKey: "", groups: null };
let atlasTimer = 0;
let atlasRequest = 0;

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...state, ...JSON.parse(raw) };
    state.paid = false;
  } catch (e) { /* keep defaults */ }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
}

function planetName(num) {
  if (!CONTENT) return String(num);
  return CONTENT.planets[String(num)] || String(num);
}

function entryFor(block, num) {
  if (!block) return null;
  const keyed = CONTENT && CONTENT.keys && CONTENT.keys[String(num)];
  const name = keyed || planetName(num);
  if (MASTERS.has(num) && block[name]) return block[name];
  const base = String(name).replace(" (мастер)", "").replace(" (master)", "");
  return block[base] || null;
}

function toast(msg, kind = "") {
  const box = $("#toasts");
  if (!box) return;
  const el = document.createElement("div");
  el.className = "toast " + kind;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 400); }, 4200);
}

function updateStatus() {
  const t = $("#statusTxt");
  const d = $("#statusDot");
  const cta = $("#navCta");
  if (!t) return;
  if (!state.profile) {
    t.textContent = tr("Прошение не подано", "No petition yet");
    d.style.background = "#69719b";
    d.style.boxShadow = "none";
    cta.textContent = tr("Подать прошение", "File a petition");
  } else if (!state.paid) {
    t.textContent = tr("Базовая версия выдана", "Basic version issued");
    d.style.background = "#ff9f1c";
    d.style.boxShadow = "0 0 10px #ff9f1c";
    cta.textContent = tr("Открыть полный доступ", "Open full access");
  } else {
    t.textContent = tr("Полный паспорт открыт", "Full passport open");
    d.style.background = "#31d68a";
    d.style.boxShadow = "0 0 10px #31d68a";
    cta.textContent = tr("Мой паспорт", "My passport");
  }
  const pdf = $("#pdfBtn");
  if (pdf) pdf.textContent = EN
    ? (state.paid ? "Download PDF" : "PDF")
    : (state.paid ? "Скачать PDF" : "PDF в боте");
}

function lens(kind, label, text) {
  if (!text) return "";
  return `<div class="lens ${kind}"><span>${label}</span><p>${esc(text)}</p></div>`;
}

function renderBanner() {
  const b = $("#docBanner");
  if (!b) return;
  if (!V) {
    b.className = "banner spec";
    b.innerHTML = "<span>" + tr("Документ появится после прошения", "The document appears after the petition") + "</span>";
    return;
  }
  if (!state.paid) {
    b.className = "banner basic";
    b.innerHTML = `<span>${tr("Базовая версия · ритм и ядро паспорта", "Basic version · the rhythm and the core")}</span><button class="btn sm" data-act="reading-pdf" type="button">${tr("Открыть полный доступ", "Open full access")}</button>`;
  } else {
    b.className = "banner full";
    b.innerHTML = "<span>" + tr("Полный паспорт", "Full passport") + "</span>";
  }
}

function radarSVG() {
  const S = SPHERES.length;
  const cx = 150;
  const cy = 150;
  const R = 104;
  let axes = "";
  let labels = "";
  const poly = [];
  SPHERES.forEach((s, i) => {
    const open = state.paid || FREE.has(s.id);
    const a = (i / S) * TAU - Math.PI / 2;
    const x = cx + Math.cos(a) * R;
    const y = cy + Math.sin(a) * R;
    axes += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(154,163,199,.2)" stroke-width=".6"/>`;
    const lx = cx + Math.cos(a) * (R + 24);
    const ly = cy + Math.sin(a) * (R + 24);
    const raw = V.nums[s.id];
    const shown = raw > 9 ? 9 : raw;
    labels += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" fill="${open ? s.color : "#69719b"}" font-family="JetBrains Mono, monospace" font-size="7" letter-spacing=".4" text-anchor="middle" dominant-baseline="middle">${esc(s.title.split(" ")[0].toUpperCase())}</text>`;
    if (open) {
      const rr = R * (shown / 9);
      poly.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
    }
  });
  let rings = "";
  [0.33, 0.66, 1].forEach((k) => {
    rings += `<circle cx="${cx}" cy="${cy}" r="${R * k}" fill="none" stroke="rgba(154,163,199,.14)" stroke-width=".6"/>`;
  });
  return `<svg class="radar" viewBox="0 0 300 300" role="img" aria-label="Вибрации девяти сфер">${rings}${axes}${poly.length > 2 ? `<polygon points="${poly.join(" ")}" fill="rgba(240,180,41,.16)" stroke="#f0b429" stroke-width="1.2"/>` : ""}${labels}</svg>`;
}

function sphereCard(s, index) {
  const num = V.nums[s.id];
  const open = state.paid || FREE.has(s.id);
  const expanded = false;
  const data = open ? entryFor(CONTENT && CONTENT.bodies[s.id], num) : null;
  const lenses = data && data.manifestation ? lens("m", tr("Проявленность", "Manifestation"), data.manifestation) : "";
  const paidLenses = state.paid && data
    ? `${lens("r", tr("Риски", "Risks"), data.risks)}${lens("p", tr("Рекомендации", "Recommendations"), data.recommendations)}`
    : "";
  const body = open
    ? `<div class="lenses">${lenses || `<p class="essay">${tr("Текст проявленности не загрузился.", "The manifestation text did not load.")}</p>`}${paidLenses}</div>`
    : "";
  const veil = open ? "" : `<div class="veil"><div class="veil-in"><p>${tr("Полный паспорт", "Full passport")}</p><button class="btn sm" type="button" data-act="buy">${tr("Реквизиты", "Payment")}</button></div></div>`;
  const detail = open
    ? `<span class="sph-score" hidden>${num}<span class="sph-planet" hidden> · ${esc(planetName(num))}</span></span>`
    : `<span>${tr("после оплаты в боте", "after payment in the bot")}</span>`;
  return `<article class="sphere${expanded ? " open" : ""}${open ? "" : " locked"}" style="--sc:${s.color}" data-sph="${index}">
    <button class="sph-top" type="button" data-act="toggle" aria-expanded="${expanded ? "true" : "false"}">
      <span class="sph-n" hidden>${pad(index + 1)}</span>
      <span class="sph-t"><b>${esc(s.title)}</b><em class="about">${esc(s.about)}</em>${detail}</span>
      <svg class="sph-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 9l6 6 6-6"/></svg>
    </button>
    <div class="sph-body"><div class="sph-inner">${body}</div></div>
    ${veil}
  </article>`;
}

function spheresHTML() {
  return `<div class="sph-head">
      <div>
        <h3>${tr("Девять сфер", "Nine spheres")}</h3>
        <p class="lead" style="margin-top:8px">${tr("Под названием каждой сферы — что она описывает.", "Under each sphere is what it describes.")} ${state.paid ? tr("Полный паспорт открыт: к тексту добавлены риски и рекомендации.", "The full passport is open: risks and recommendations are added to the text.") : tr("В базовой версии открыт момент проявленности четырёх сфер. Остальные тексты, риски, рекомендации и формулы приходят после оплаты.", "The basic version opens the moment of manifestation of four spheres. The other texts, risks, recommendations, and formulas come after payment.")}</p>
      </div>
      ${radarSVG()}
    </div>
    <div class="sph-list">${SPHERES.map(sphereCard).join("")}</div>`;
}

function paywallBlock(text) {
  return `<div class="pad"><p class="lead">${text}</p><button class="btn sm" type="button" data-act="buy">${tr("Реквизиты для оплаты", "Pay in the bot")}</button></div>`;
}

function cyclesHTML() {
  if (!state.paid) {
    return paywallBlock(tr("Тексты семилетних циклов входят в полный паспорт. Он приходит в бот после того, как оплата подтверждена в Telegram.", "The seven-year cycle texts are part of the full passport. They arrive in the bot after the payment is confirmed in Telegram."));
  }
  const rows = cyclesOf(V);
  const cards = rows.map((c) => {
    const showText = state.paid || c.current;
    const data = showText ? entryFor(CONTENT && CONTENT.cycle, c.energy) : null;
    const text = data
      ? `${lens("m", tr("Проявленность", "Manifestation"), data.manifestation)}${lens("p", tr("Фокус", "Focus"), data.focus)}${lens("r", tr("Риски", "Risks"), data.risks)}${lens("p", tr("Рекомендации", "Recommendations"), data.recommendations)}`
      : `<p class="formula">${tr("Текст цикла открывается вместе с полным документом.", "The cycle text opens with the full document.")}</p>`;
    return `<article class="cyc${c.current ? " now" : ""}">
      <div class="cyc-y">${c.current ? tr("Сейчас", "Now") : tr("Цикл", "Cycle")} · ${c.start}–${c.end} ${tr("лет", "years")}</div>
      <div class="cyc-n">${c.n}</div>
      <div class="cyc-t">${c.energy} · ${esc(planetName(c.energy))}</div>
      ${text}
    </article>`;
  }).join("");
  return `<div class="pad">
    <h3>${tr("Семилетние циклы", "Seven-year cycles")}</h3>
    <p class="lead" style="margin:8px 0 16px">${EN
      ? `Now cycle ${V.cycle}, ages ${V.cycleStart}–${V.cycleEnd}, energy ${V.cycleEnergy} · ${esc(planetName(V.cycleEnergy))}.`
      : `Сейчас ${V.cycle}-й цикл, ${V.cycleStart}–${V.cycleEnd} лет, энергия ${V.cycleEnergy} · ${esc(planetName(V.cycleEnergy))}.`}</p>
    <div class="cyc-grid">${cards}</div>
  </div>`;
}

function matrixHTML() {
  if (!state.paid) {
    return paywallBlock(tr("Буквы, суммы и сложения до свёртки входят в полный паспорт. В базовой версии их нет.", "The letters, sums, and additions before the fold are part of the full passport. The basic version does not include them."));
  }
  const words = V.parts.map((p) => {
    const chips = p.items.length
      ? p.items.map((it) => `<span class="lt${it.v === 0 ? " v" : ""}"><b>${esc(it.ch)}</b><span>${it.v}</span></span>`).join("")
      : `<span class="formula">нет букв</span>`;
    return `<div class="mtx-word"><h4>${esc(p.label)} · сумма ${p.sum}</h4><div class="lts">${chips}</div></div>`;
  }).join("");
  const n = V.nums;
  const lines = [
    ["Физическое тело", `${V.fio} + ${V.day}`, n.physical],
    ["Астральное тело", `${V.parts[1].sum} + ${V.month}`, n.astral],
    ["Ментальное тело", `${V.parts[0].sum} + ${V.year}`, n.mental],
    ["Жизненная задача", `${V.day} + ${V.month} + ${V.year}`, n.life],
    ["Родовой эгрегор", `${V.fio}`, n.egregor],
    ["Высшее Я", `${V.fio} + ${V.dateDigits}`, n.higher],
    ["Родовая программа", `${n.mental} + ${n.egregor}`, n.program],
    ["Социальная задача", `${n.astral} + ${n.life}`, n.social],
    ["Сочетание задач", `${n.social} + ${n.life}`, n.combo],
    ["Энергия цикла", `${n.life} + ${V.cycle}`, V.cycleEnergy],
  ];
  const table = lines.map(([name, expr, val]) => `<tr><td>${esc(name)}</td><td class="formula">${esc(expr)}</td><td>${val}</td><td>${esc(planetName(val))}</td></tr>`).join("");
  return `<div class="pad">
    <h3>Матрица расчёта</h3>
    <p class="lead" style="margin:8px 0 16px">Буква «ё» считается как 7. Год в ментальном теле берётся целиком, не как сумма цифр. Мастер-числа 11, 22, 33, 44, 55, 66, 77, 88 и 99 не сворачиваются.</p>
    ${words}
    <div class="cmp" style="margin-top:18px"><table class="mx">
      <thead><tr><th>Сфера</th><th>До свёртки</th><th>Число</th><th>Планета</th></tr></thead>
      <tbody>${table}</tbody>
    </table></div>
  </div>`;
}

function manifestation(blockId, num) {
  const data = entryFor(CONTENT && CONTENT.bodies && CONTENT.bodies[blockId], num);
  return (data && data.manifestation) || "";
}

function pairReport(other) {
  const life = reduceNumber(V.nums.life + other.nums.life);
  const social = reduceNumber(V.nums.social + other.nums.social);
  const shared = SPHERES.filter((s) => V.nums[s.id] === other.nums[s.id]);
  const sharedLine = shared.length
    ? tr("Одно и то же число в сферах: ", "The same number in the spheres: ") + shared.map((s) => `${s.title.toLowerCase()} · ${V.nums[s.id]} ${planetName(V.nums[s.id])}`).join("; ") + "."
    : tr("Одинаковых чисел нет: сферы собраны из разных планет.", "No number is repeated: the spheres are assembled from different planets.");
  const rows = SPHERES.map((s) => {
    const a = V.nums[s.id];
    const b = other.nums[s.id];
    return `<tr><td>${esc(s.title)}</td><td>${a} · ${esc(planetName(a))}</td><td>${b} · ${esc(planetName(b))}</td><td>${a === b ? tr("совпадает", "matches") : ""}</td></tr>`;
  }).join("");
  const person = (p) => `<article class="pair-col">
      <h4>${esc(p.full)}</h4>
      <p class="formula">${esc(p.dateStr)} · ${p.age} ${tr("лет", "years")}</p>
      ${lens("m", `${tr("Жизненная задача", "Life task")} · ${p.nums.life} · ${planetName(p.nums.life)}`, manifestation("life", p.nums.life))}
      ${lens("m", `${tr("Социальная задача", "Social task")} · ${p.nums.social} · ${planetName(p.nums.social)}`, manifestation("social", p.nums.social))}
    </article>`;
  return `<div class="pair-report">
    <p class="pair-same">${esc(sharedLine)}</p>
    <div class="pair-board">${person(V)}${person(other)}</div>
    <div class="pair-vector">
      <h4>${tr("Общий вектор", "Shared vector")}</h4>
      <p class="lead">${tr("Свёртка двух чисел. Это не третий человек и не отдельная формула пары: ниже тот же текст сферы, который уже есть у этого числа.", "A fold of two numbers. This is not a third person and not a separate formula for the pair: below is the same sphere text that already belongs to this number.")}</p>
      ${lens("m", `${tr("Жизненные задачи вместе", "Life tasks together")} · ${life} · ${planetName(life)}`, manifestation("life", life))}
      ${lens("m", `${tr("Социальные задачи вместе", "Social tasks together")} · ${social} · ${planetName(social)}`, manifestation("social", social))}
    </div>
    <div class="cmp" style="margin-top:16px"><table>
      <thead><tr><th>${tr("Сфера", "Sphere")}</th><th>${esc(V.full)}</th><th>${esc(other.full)}</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
  </div>`;
}

function keysHTML() {
  if (!state.paid) {
    return paywallBlock(tr("Созвучие двух паспортов входит в полный документ и открывается после подтверждения оплаты.", "The resonance of two passports is part of the full document and opens after the payment is confirmed."));
  }
  return `<div class="pad">
    <h3>${tr("Созвучие", "Resonance")}</h3>
    <p class="lead" style="margin:8px 0 16px">${tr("Два паспорта считаются теми же формулами. Рядом встают жизненная и социальная задачи каждого, затем их свёртка. Общий вектор читается текстом уже известной сферы, а не новым гороскопом пары.", "Two passports are calculated with the same formulas. The life task and the social task of each stand side by side, then their fold. The shared vector is read in the text of a sphere you already know, not as a new horoscope of the pair.")}</p>
    <form class="reso-form pair-form" id="keyForm">
      <div class="field"><label for="kLast">${tr("Фамилия", "Surname")}</label><input id="kLast" type="text" autocomplete="off"></div>
      <div class="field"><label for="kFirst">${tr("Имя", "First name")}</label><input id="kFirst" type="text" autocomplete="off"></div>
      <div class="field"><label for="kMiddle">${tr("Отчество, если есть", "Middle name, if any")}</label><input id="kMiddle" type="text" autocomplete="off"></div>
      <div class="dob">
        <select id="kDay" aria-label="${tr("День", "Day")}"></select>
        <select id="kMonth" aria-label="${tr("Месяц", "Month")}"></select>
        <select id="kYear" aria-label="${tr("Год", "Year")}"></select>
      </div>
      <button class="btn sm" type="submit">${tr("Сложить паспорта", "Fold the passports")}</button>
    </form>
    <div id="keyOut"><p class="lead" style="margin-top:16px">${tr("Введите второй паспорт — имя и дату, как в документе.", "Enter the second passport: the name and the date, as in the document.")}</p></div>
  </div>`;
}

function profileDate() {
  const p = state.profile;
  if (!p || !p.d || !p.m || !p.y) return "";
  return `${String(p.d).padStart(2, "0")}.${String(p.m).padStart(2, "0")}.${p.y}`;
}

function readingBlock(label, text) {
  const value = String(text || "").trim();
  if (!value) return "";
  return `<p class="reading-k">${esc(label)}</p><p>${esc(value)}</p>`;
}

function readingLocked(title, teaser) {
  return `<article class="pair-card reading-card is-locked">
    <h3>${esc(title || "")}</h3>
    <p class="teaser">${esc(teaser || "")}</p>
    <button class="btn sm" type="button" data-act="reading-pdf">${tr("Открыть полный доступ", "Open full access")}</button>
  </article>`;
}

function readingOpen(card) {
  return `<article class="pair-card reading-card">
    <h3>${esc(card.title || "")}</h3>
    ${readingBlock(tr("Как проявляется", "How it shows up"), card.manifestation)}
    ${readingBlock(tr("Риски", "Risks"), card.risks)}
    ${readingBlock(tr("Рекомендации", "Recommendations"), card.recommendations)}
    ${readingBlock(tr("Профессии", "Professions"), card.professions)}
  </article>`;
}

function resourceLevel(line) {
  const chip = line.chip || "";
  const label = line.level || "";
  if (!chip) return readingBlock(tr("Уровень", "Level"), label);
  return `<p class="resource-level" data-level="${esc(chip)}">${esc(label)}</p>`;
}

function readingSection(section) {
  if (section.locked) return readingLocked(section.title, section.teaser);
  const cards = (section.cards || []).map((card) => (card.locked ? readingLocked(card.title, card.teaser) : readingOpen(card))).join("");
  const lead = section.lead ? `<p class="resource-lead">${esc(section.lead)}</p>` : "";
  const lines = (section.lines || []).map((line) => `<article class="pair-card reading-card">
      <h3>${esc(line.title || "")}</h3>
      ${resourceLevel(line)}
      <p>${esc(line.description || "")}</p>
    </article>`).join("");
  const timeline = (section.timeline || []).map((row) => `<article class="pair-card reading-card">
      <p class="reading-k">${esc(row.horizon || "")}</p>
      <h3>${esc(row.period || "")}</h3>
      <p>${esc(row.focus || "")}</p>
    </article>`).join("");
  const epochs = (section.epochs || []).map((row) => `<article class="pair-card reading-card">
      <p class="reading-k">${esc(row.title || "")}</p>
      <h3>${esc(row.period || "")}</h3>
      <p>${esc(row.focus || "")}</p>
    </article>`).join("");
  const note = section.disclaimer ? `<p class="fine">${esc(section.disclaimer)}</p>` : "";
  return `<section class="reading-stack"><h2 class="reading-h">${esc(section.title || "")}</h2>${lead}${cards}${lines}${timeline}${epochs}${note}</section>`;
}

function renderTodayReading() {
  const today = reading?.tabs?.today || {};
  const cards = (today.cards || []).map((row) => `<article class="pair-card reading-card">
      <p class="reading-k">${esc(row.horizon || "")}</p>
      <h3>${esc(row.period || "")}</h3>
      <p>${esc(row.focus || "")}</p>
    </article>`).join("");
  return `<p class="reading-date">${esc(today.date || "")}</p>
    <h2 class="reading-h">${esc(today.headline || tr("Твой ритм на сегодня", "Your rhythm for today"))}</h2>${cards}`;
}

function chapterTitle(title) {
  return String(title || "").replace(/^\d+\.\s*/, "");
}

function renderEnergies(block) {
  const cards = block?.cards || [];
  if (!cards.length) return "";
  const how = tr("Проявленность", "Manifestation");
  const skew = tr("Перекос", "Skew");
  const practice = tr("Практика", "Practice");
  const rows = cards.map((card) => `<details class="energy-card" name="energies" style="--mark:${esc(card.color || "")}">
      <summary>
        <span class="energy-label">
          <h3>${esc(card.title || "")}</h3>
          <p class="energy-sub">${esc(card.subtitle || "")}</p>
        </span>
      </summary>
      <div class="energy-body">
        <p class="reading-k">${esc(how)}</p><p>${esc(card.manifestation || "")}</p>
        <p class="reading-k">${esc(skew)}</p><p>${esc(card.skew || "")}</p>
        <p class="reading-k">${esc(practice)}</p><p>${esc(card.practice || "")}</p>
      </div>
    </details>`).join("");
  return `<section class="energy-cut"><h2>${esc(block.title || "")}</h2><div class="energy-list">${rows}</div></section>`;
}

function renderPortrait(portrait) {
  const text = String(portrait?.text || "").trim();
  if (!text) return "";
  const title = portrait.title || tr("Портрет", "Portrait");
  const paragraphs = text.split(/\n\n+/).map((part) => `<p>${esc(part)}</p>`).join("");
  return `<article class="pair-card"><h2>${esc(title)}</h2>${paragraphs}</article>`;
}

function renderPassportReading() {
  const tab = reading?.tabs?.passport || {};
  const sections = tab.sections || [];
  const synthesis = tab.synthesis || {};
  const contentsLabel = tr("Оглавление", "Contents");
  if (passportChapter !== null) {
    const body = passportChapter >= sections.length
      ? (synthesis.locked ? readingLocked(synthesis.title, synthesis.teaser) : readingOpen(synthesis))
      : readingSection(sections[passportChapter]);
    return `<button type="button" class="toc-back" id="toc-back">${esc(contentsLabel)}</button>${body}`;
  }
  const rows = sections.map((section, index) => `<button type="button" class="toc-row${section.locked ? " is-locked" : ""}" data-chapter="${index}">
      <span class="toc-num">${String(index + 1).padStart(2, "0")}</span>
      <span class="toc-name">${esc(chapterTitle(section.title))}</span>
      <span class="toc-mark">${section.locked ? "·" : ""}</span>
    </button>`).join("");
  const closingIndex = sections.length;
  const closingTitle = chapterTitle(synthesis.title) || tr("Итог", "Balance");
  const person = state.profile || {};
  const who = [person.last, person.first, person.middle].filter(Boolean).join(" ");
  return `<p class="holder">${esc(who)}</p>
    <p class="reading-date">${esc(profileDate())}</p>
    <p class="toc-label">${esc(contentsLabel)}</p>
    <nav class="toc" aria-label="${esc(contentsLabel)}">${rows}
      <button type="button" class="toc-row${synthesis.locked ? " is-locked" : ""}" data-chapter="${closingIndex}">
        <span class="toc-num">${String(closingIndex + 1).padStart(2, "0")}</span>
        <span class="toc-name">${esc(closingTitle)}</span>
        <span class="toc-mark">${synthesis.locked ? "·" : ""}</span>
      </button>
    </nav>
    ${renderEnergies(tab.energies)}
    ${renderPortrait(tab.portrait)}`;
}

function renderPairReading() {
  const p = state.profile || {};
  const field = (id, label, value, placeholder) => `
    <div class="field"><label for="${id}">${esc(label)}</label>
      <input id="${id}" type="text" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off" spellcheck="false">
    </div>`;
  return `<form id="docPairForm" class="reading-form">
      <h2 class="reading-h">${tr("Совместимость пары", "Pair compatibility")}</h2>
      <div class="reading-people">
        <div>
          <h3>${tr("Вы", "You")}</h3>
          ${field("doc-p1-last", tr("Фамилия", "Surname"), p.last || "", "")}
          ${field("doc-p1-first", tr("Имя", "First name"), p.first || "", "")}
          ${field("doc-p1-middle", tr("Отчество", "Middle name"), p.middle || "", "")}
          ${field("doc-p1-date", tr("Дата рождения", "Date of birth"), profileDate(), "16.07.2000")}
        </div>
        <div>
          <h3>${tr("Второй человек", "The other person")}</h3>
          ${field("doc-p2-last", tr("Фамилия", "Surname"), "", "")}
          ${field("doc-p2-first", tr("Имя", "First name"), "", "")}
          ${field("doc-p2-middle", tr("Отчество", "Middle name"), "", "")}
          ${field("doc-p2-date", tr("Дата рождения", "Date of birth"), "", "03.11.1995")}
        </div>
      </div>
      <button class="btn solid" type="submit">${tr("Собрать разбор", "Assemble the reading")}</button>
      <p id="doc-pair-status" class="reading-date"></p>
      <div id="doc-pair-cards" class="reading-stack"></div>
    </form>
    ${renderClosenessReading(p)}`;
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

function fillClosenessFromProfile(p) {
  if (closenessForm.filled) return;
  closenessForm.leftLast = p.last || "";
  closenessForm.leftFirst = p.first || "";
  closenessForm.leftMiddle = p.middle || "";
  closenessForm.leftDate = profileDate();
  closenessForm.filled = true;
}

function renderClosenessResult(result) {
  if (!result) return "";
  const left = result.left_person || {};
  const right = result.right_person || {};
  const personal = result.personal || {};
  const periods = (result.same_period || []).map((row) => `<article class="pair-card">
      <p class="pair-k">${esc(row.age || "")} · позиция ${esc(row.position)}</p>
      <h3>${esc(row.digit)} · ${esc(row.task_title || "")}</h3>
      <p>${tr("повторов", "repeats")}: ${esc(row.left_repeats)} и ${esc(row.right_repeats)}</p>
    </article>`).join("") || `<p>${tr("Совпадающих цифр в одном периоде нет.", "No matching digits in the same period.")}</p>`;
  const shared = (result.shared_digits || []).map((row) => `<p>${esc(row.digit)} · ${esc(row.task_title || "")}: ${esc(row.left_repeats)} и ${esc(row.right_repeats)}, ${esc(row.match_kind)}</p>`).join("");
  const scores = result.proposed_scores || {};
  const weights = scores.weights || {};
  return `<article class="pair-card">
      <p class="pair-k">${esc(left.last || "")} ${esc(left.first || "")} ${esc(left.middle || "")}</p>
      <p class="codes-code">${esc(left.code || "")}</p>
      <p>${tr("Личное число", "Personal number")} ${esc(left.personal_number)} · ${esc(left.personal_title || "")}</p>
      <p class="pair-k">${esc(right.last || "")} ${esc(right.first || "")} ${esc(right.middle || "")}</p>
      <p class="codes-code">${esc(right.code || "")}</p>
      <p>${tr("Личное число", "Personal number")} ${esc(right.personal_number)} · ${esc(right.personal_title || "")}</p>
    </article>
    <article class="pair-card">
      <p class="pair-k">${tr("Личные числа", "Personal numbers")}</p>
      <h3>${esc(personal.left)} и ${esc(personal.right)}</h3>
      <p>${esc(personal.degree || "")}: ${esc(personal.level || "")}</p>
      <p>${esc(result.caption_note || "")}</p>
    </article>
    <article class="pair-card">
      <p class="pair-k">${tr("Совпадающие цифры в одинаковых периодах жизни", "Matching digits in the same life periods")}</p>
      ${periods}
    </article>
    <article class="pair-card">
      <p class="pair-k">${tr("Общие цифры и число повторов", "Shared digits and repeats")}</p>
      ${shared}
    </article>
    <article class="pair-card">
      <p class="pair-k">${tr("Предложение, не текст документа", "Proposal, not the document text")}</p>
      <p>${esc(result.proposal_note || "")}</p>
      <p>Полное совпадение: одна и та же цифра на одной позиции, то есть в одном периоде жизни. Частичное совпадение: цифра есть у обоих, но не на одной позиции.</p>
      <p>Предложенные веса: личное число ${esc(weights.personal)}%, совпадения в одинаковых периодах ${esc(weights.same_period)}%, общие цифры и повторы ${esc(weights.shared_digits)}%.</p>
      <p>Предложенный итог: ${esc(scores.level || "")}, ${esc(scores.percent)} из 100.</p>
    </article>
    <article class="pair-card">
      <p class="pair-k">${tr("Итоговый вывод", "Conclusion")}</p>
      <p>${esc(result.conclusion || "")}</p>
      <p>${esc(result.disclaimer || "")}</p>
    </article>`;
}

function renderClosenessReading(p) {
  fillClosenessFromProfile(p || {});
  const field = (id, label, value, placeholder) => `
    <div class="field"><label for="${id}">${esc(label)}</label>
      <input id="${id}" type="text" value="${esc(value)}" placeholder="${esc(placeholder || "")}" autocomplete="off" spellcheck="false">
    </div>`;
  return `<form id="docClosenessForm" class="reading-form">
      <h2 class="reading-h">${tr("Духовная близость", "Spiritual closeness")}</h2>
      <p>${tr("Фамилия, имя, отчество и дата рождения двух людей дают их личные коды.", "Last name, first name, patronymic, and date of birth of two people give their personal codes.")}</p>
      <div class="reading-people">
        <div>
          <h3>${tr("Вы", "You")}</h3>
          ${field("doc-c1-last", tr("Фамилия", "Surname"), closenessForm.leftLast, "")}
          ${field("doc-c1-first", tr("Имя", "First name"), closenessForm.leftFirst, "")}
          ${field("doc-c1-middle", tr("Отчество", "Middle name"), closenessForm.leftMiddle, "")}
          ${field("doc-c1-father", tr("Имя отца", "Father's name"), closenessForm.leftFather, "")}
          ${field("doc-c1-date", tr("Дата рождения", "Date of birth"), closenessForm.leftDate, "16.07.2000")}
        </div>
        <div>
          <h3>${tr("Второй человек", "The other person")}</h3>
          ${field("doc-c2-last", tr("Фамилия", "Surname"), closenessForm.rightLast, "")}
          ${field("doc-c2-first", tr("Имя", "First name"), closenessForm.rightFirst, "")}
          ${field("doc-c2-middle", tr("Отчество", "Middle name"), closenessForm.rightMiddle, "")}
          ${field("doc-c2-father", tr("Имя отца", "Father's name"), closenessForm.rightFather, "")}
          ${field("doc-c2-date", tr("Дата рождения", "Date of birth"), closenessForm.rightDate, "16.07.2000")}
        </div>
      </div>
      <button class="btn solid" type="submit">${tr("Сравнить коды", "Compare the codes")}</button>
      <p id="doc-closeness-status" class="reading-date">${esc(closenessError)}</p>
      <div id="doc-closeness-result" class="reading-stack">${renderClosenessResult(closenessResult)}</div>
    </form>`;
}

function readClosenessForm() {
  const read = (id) => $(id)?.value.trim() || "";
  closenessForm.leftLast = read("#doc-c1-last");
  closenessForm.leftFirst = read("#doc-c1-first");
  closenessForm.leftMiddle = read("#doc-c1-middle");
  closenessForm.leftFather = read("#doc-c1-father");
  closenessForm.leftDate = read("#doc-c1-date");
  closenessForm.rightLast = read("#doc-c2-last");
  closenessForm.rightFirst = read("#doc-c2-first");
  closenessForm.rightMiddle = read("#doc-c2-middle");
  closenessForm.rightFather = read("#doc-c2-father");
  closenessForm.rightDate = read("#doc-c2-date");
}

function bindClosenessForm() {
  $("#docClosenessForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    readClosenessForm();
    const status = $("#doc-closeness-status");
    if (status) status.textContent = tr("Сравниваем коды…", "Comparing the codes…");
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
        closenessError = data.error || tr("Проверьте оба имени и обе даты.", "Check both names and both dates.");
        if (status) status.textContent = closenessError;
        const root = $("#doc-closeness-result");
        if (root) root.innerHTML = "";
        return;
      }
      closenessResult = data;
      closenessError = "";
      if (status) status.textContent = "";
      const root = $("#doc-closeness-result");
      if (root) root.innerHTML = renderClosenessResult(data);
    } catch (err) {
      closenessError = tr("Проверьте оба имени и обе даты.", "Check both names and both dates.");
      if (status) status.textContent = closenessError;
    }
  });
}

function renderBrandReading() {
  const p = state.profile || {};
  const field = (id, label, value, placeholder) => `
    <div class="field"><label for="${id}">${esc(label)}</label>
      <input id="${id}" type="text" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off" spellcheck="false">
    </div>`;
  return `<form id="docBrandForm" class="reading-form">
      <h2 class="reading-h">${tr("Код бренда и даты запуска", "Brand code and launch date")}</h2>
      ${field("doc-brand-name", tr("Название бренда", "Brand name"), "", tr("Паспорт души", "Soul Passport"))}
      ${field("doc-brand-launch", tr("Дата запуска", "Launch date"), "", "01.12.2026")}
      <h3>${tr("Основатель", "Founder")}</h3>
      ${field("doc-brand-last", tr("Фамилия", "Surname"), p.last || "", "")}
      ${field("doc-brand-first", tr("Имя", "First name"), p.first || "", "")}
      ${field("doc-brand-middle", tr("Отчество", "Middle name"), p.middle || "", "")}
      ${field("doc-brand-date", tr("Дата рождения", "Date of birth"), profileDate(), "16.07.2000")}
      <button class="btn solid" type="submit">${tr("Собрать код бренда", "Assemble the brand code")}</button>
      <p id="doc-brand-status" class="reading-date"></p>
      <div id="doc-brand-cards" class="reading-stack"></div>
    </form>`;
}

function renderPdfReading() {
  const pdf = reading?.tabs?.pdf || {};
  const pay = reading?.pay || {};
  if (pdf.ready && state.accessCode) {
    return `<article class="pair-card reading-card">
      <h2 class="reading-h">${esc(pdf.cta_title || tr("Скачать PDF", "Download the PDF"))}</h2>
      <p>${esc(pdf.cta_subtitle || "")}</p>
      <button class="btn solid" id="docPdfDownload" type="button">${tr("Скачать Паспорт души", "Download the Soul Passport")}</button>
    </article>`;
  }
  const card = pay.method === "card"
    ? `<p class="reading-k">${tr("Банк", "Bank")}</p><p>${esc(pay.bank || "Сбербанк")}</p>
       <p class="reading-k">${tr("Карта", "Card")}</p><p>${esc(pay.card || "")}</p>
       <p class="reading-k">${tr("Получатель", "Recipient")}</p><p>${esc(pay.recipient || "")}</p>
       <button class="btn sm" id="docCopyCard" type="button">${tr("Скопировать карту", "Copy the card")}</button>`
    : `<p>${tr("Оплата в боте через Telegram Stars.", "Payment in the bot with Telegram Stars.")}</p>`;
  return `<article class="pair-card reading-card">
      <h2 class="reading-h">${esc(pdf.cta_title || tr("Открыть полный доступ", "Open full access"))}</h2>
      <p class="reading-price">${esc(pay.price || "")}</p>
      <p>${esc(pdf.cta_subtitle || "")}</p>
      ${card}
      <div class="form-actions"><button class="btn solid" id="docPdfBot" type="button">${tr("Я оплатил в боте", "I paid in the bot")}</button></div>
      <form id="pdfPromo" class="promo-form"><label for="pdfPromoCode">${tr("Промокод", "Promo code")}</label><input id="pdfPromoCode" type="text" autocomplete="off" spellcheck="false" placeholder="${tr("егор", "egor")}"><button class="btn sm" type="submit">${tr("Открыть паспорт", "Open the passport")}</button><p></p></form>
    </article>`;
}

function atlasPerson() {
  const p = state.profile || {};
  return { last: p.last, first: p.first, middle: p.middle || "", date: profileDate() };
}

function atlasRows(items) {
  return `<div class="atlas-rows">${items.map((item) => `<button type="button" class="atlas-row" data-symptom="${esc(item.id)}">
      <strong>${esc(item.title || "")}</strong>
      <span>${esc(item.matched_hint || item.emotional_root || "")}</span>
    </button>`).join("")}</div>`;
}

function atlasTiles(categories) {
  return `<div class="atlas-tiles">${categories.map((item) => `<button type="button" class="atlas-tile" data-category="${esc(item.category || "")}">
      <span>${esc(item.category || "")}</span>
      <b>· ${esc(item.count)}</b>
    </button>`).join("")}</div>`;
}

function atlasGroupTiles(groups) {
  return `<div class="atlas-tiles">${groups.map((item) => `<button type="button" class="atlas-tile" data-group="${esc(item.id || "")}">
      <span>${esc(item.title || "")}</span>
      <b>· ${esc(item.total)}</b>
    </button>`).join("")}</div>`;
}

function atlasCurrentGroup() {
  return (atlas.groups || []).find((item) => item.id === atlas.group) || null;
}

function atlasCard(detail) {
  const questions = (detail.reflection_questions || []).map((q) => `<li>${esc(q)}</li>`).join("");
  const link = detail.personal_link
    ? `<article class="atlas-link"><h3>${esc(detail.personal_link.headline || "")}</h3><p>${esc(detail.personal_link.text || "")}</p></article>`
    : "";
  return `<button type="button" class="atlas-back" id="atlas-back">← Назад</button>
    <p class="reading-k">${esc(detail.category || "")}</p>
    <h2 class="atlas-card-title">${esc(detail.title || "")}</h2>
    ${link}
    <article class="atlas-block"><h3>Эмоциональный корень</h3><p>${esc(detail.emotional_root || "")}</p></article>
    <article class="atlas-block"><h3>Внутренний конфликт</h3><p>${esc(detail.inner_conflict || "")}</p></article>
    <article class="atlas-block"><h3>Защитный смысл</h3><p>${esc(detail.protective_meaning || "")}</p></article>
    <article class="atlas-block"><h3>3 вопроса для саморефлексии</h3><ol class="atlas-questions">${questions}</ol></article>
    <article class="atlas-block"><h3>Бережный телесный шаг</h3><p>${esc(detail.body_step || "")}</p></article>
    <p class="fine">${esc(detail.disclaimer || "")}</p>`;
}

function renderAtlas() {
  if (atlas.detailId) return `<div id="atlas-detail"><p class="fine">Открываем карточку…</p></div>`;
  const clearHidden = atlas.q.trim() ? "" : " hidden";
  return `<h2 class="atlas-title">Атлас психосоматики</h2>
    <div class="atlas-search">
      <input id="atlas-q" type="text" enterkeyhint="search" autocomplete="off" placeholder="Поясница, бессонница, прокрастинация…" value="${esc(atlas.q)}">
      <button type="button" id="atlas-clear" class="atlas-clear" aria-label="Очистить"${clearHidden}>×</button>
    </div>
    <div id="atlas-stage"></div>`;
}

async function paintAtlasMine(ticket) {
  const pane = $("#atlas-pane");
  if (!pane) return;
  const person = atlasPerson();
  const key = `${person.last}|${person.first}|${person.date}`;
  try {
    if (!atlas.focus || atlas.focusKey !== key) {
      const response = await fetch("/api/atlas/personal-focus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(person),
      });
      const data = await response.json();
      if (ticket !== atlasRequest) return;
      atlas.focus = Array.isArray(data) ? data : [];
      atlas.focusKey = key;
    }
    const host = $("#atlas-pane");
    if (ticket !== atlasRequest || !host) return;
    host.innerHTML = atlas.focus.length
      ? atlasRows(atlas.focus)
      : `<p class="atlas-empty">Для этого паспорта отдельные зоны не выделились.</p>`;
  } catch (err) {
    if (ticket !== atlasRequest) return;
    const host = $("#atlas-pane");
    if (host) host.innerHTML = `<p class="atlas-empty">Подборка сейчас не открылась.</p>`;
  }
}

async function paintAtlasAll(ticket) {
  const pane = $("#atlas-pane");
  if (!pane) return;
  try {
    if (!atlas.groups) {
      const response = await fetch("/api/atlas/groups");
      const data = await response.json();
      if (ticket !== atlasRequest) return;
      atlas.groups = Array.isArray(data) ? data : [];
    }
    const host = $("#atlas-pane");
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
      host.innerHTML = `<button type="button" class="atlas-back" data-atlas-up="1">← Назад</button>${atlasTiles(subs)}`;
      return;
    }
    if (!atlas.category && subs.length === 1) atlas.category = subs[0].category || "";
    const response = await fetch("/api/atlas/search?category=" + encodeURIComponent(atlas.category));
    const items = await response.json();
    if (ticket !== atlasRequest) return;
    const list = $("#atlas-pane");
    if (!list) return;
    list.innerHTML = `<button type="button" class="atlas-back" data-atlas-up="1">← Назад</button>${atlasRows(Array.isArray(items) ? items : [])}`;
  } catch (err) {
    if (ticket !== atlasRequest) return;
    const host = $("#atlas-pane");
    if (host) host.innerHTML = `<p class="atlas-empty">Список сейчас не открылся.</p>`;
  }
}

async function paintAtlas() {
  const stage = $("#atlas-stage");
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
  const mineOn = atlas.pane !== "all";
  stage.innerHTML = `<div class="atlas-switch" role="tablist">
      <button type="button" data-pane="mine" class="${mineOn ? "on" : ""}" role="tab" aria-selected="${mineOn}">Мои зоны</button>
      <button type="button" data-pane="all" class="${mineOn ? "" : "on"}" role="tab" aria-selected="${!mineOn}">Весь атлас</button>
    </div>
    <div id="atlas-pane"></div>`;
  if (mineOn) await paintAtlasMine(ticket);
  else await paintAtlasAll(ticket);
}

async function openAtlasCard(id) {
  const root = $("#atlas-detail");
  if (!root) return;
  try {
    const response = await fetch("/api/atlas/symptom/" + encodeURIComponent(id), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(atlasPerson()),
    });
    const detail = await response.json();
    if (!response.ok || !detail.title) {
      root.innerHTML = `<button type="button" class="atlas-back" id="atlas-back">← Назад</button><p class="fine">${esc(detail.error || "Карточка не открылась.")}</p>`;
      return;
    }
    root.innerHTML = atlasCard(detail);
  } catch (err) {
    root.innerHTML = `<button type="button" class="atlas-back" id="atlas-back">← Назад</button><p class="fine">Карточка не открылась.</p>`;
  }
}

function fillCodesFromProfile() {
  if (codesForm.filled) return;
  const p = state.profile || {};
  codesForm.last = p.last || "";
  codesForm.first = p.first || "";
  codesForm.middle = p.middle || "";
  codesForm.date = profileDate();
  codesForm.filled = true;
}

function codesField(id, label, value, placeholder) {
  return `<div class="field"><label for="${id}">${esc(label)}</label>
      <input id="${id}" type="text" value="${esc(value)}" placeholder="${esc(placeholder || "")}" autocomplete="off" spellcheck="false">
    </div>`;
}

function renderCodesResult(result) {
  if (!result) return "";
  const stages = (result.stages || []).map((stage) => {
    const rows = (stage.positions || []).map((row) => {
      const marks = [];
      if (row.repeated) marks.push(tr("Повтор задачи, особая важность", "Repeated task, especially important"));
      if (row.matches_personal) marks.push(tr("Совпадает с главной задачей", "Matches the main task"));
      const ageNote = row.age_note ? `, ${row.age_note}` : "";
      return `<article class="pair-card">
        <p class="pair-k">${esc(row.age || "")}${esc(ageNote)} · ${esc(row.block || "")}</p>
        <h3>${esc(row.digit)} · ${esc(row.task_title || "")}</h3>
        <p>${esc(row.origin || "")}</p>
        <p class="codes-task">${esc(row.task_full || row.task_brief || "")}</p>
        ${marks.length ? `<p>${esc(marks.join(". "))}</p>` : ""}
      </article>`;
    }).join("");
    return `<section class="reading-stack">
      <h3 class="reading-h">${esc(stage.title || "")}</h3>
      <p class="pair-k">${esc(stage.ages || "")} · ${esc(stage.block || "")}</p>
      <p>${esc(stage.curator || "")}</p>
      <p class="codes-group">${esc(stage.group || "")}</p>
      ${rows}
    </section>`;
  }).join("");
  const previous = result.previous
    ? `<article class="pair-card"><p class="pair-k">${tr("Прежние фамилия или имя", "Previous last name or first name")}</p><h3>${esc(result.previous.code || "")}</h3><p>${tr("Личное число", "Personal number")} ${esc(result.previous.personal_number)} · ${esc(result.previous.personal_title || "")}</p></article>`
    : "";
  const rule = String(result.surname_change_rule || "").split(/\n\n+/).map((part) => `<p>${esc(part)}</p>`).join("");
  return `<article class="pair-card">
      <p class="pair-k">${esc(result.last || "")} ${esc(result.first || "")} ${esc(result.middle || result.patronymic_used || "")}</p>
      <p class="codes-code">${esc(result.code || "")}</p>
      <p class="pair-k">${tr("Личное число", "Personal number")}</p>
      <h3>${esc(result.personal_number)} · ${esc(result.personal_title || "")}</h3>
      <p class="codes-task">${esc(result.personal_full || result.personal_brief || "")}</p>
    </article>
    ${stages}
    ${previous}
    <article class="pair-card"><p class="pair-k">${tr("Смена фамилии", "Name change")}</p>${rule}</article>`;
}

function renderCodesReading() {
  fillCodesFromProfile();
  return `<form id="docCodesForm" class="reading-form">
      <h2 class="reading-h">${tr("Личный код", "Personal codes")}</h2>
      <p>${tr("Фамилия, имя, отчество и дата рождения дают личный код из девяти цифр по трём этапам.", "Last name, first name, patronymic, and date of birth give a personal code of nine digits.")}</p>
      ${codesField("doc-codes-last", tr("Фамилия", "Surname"), codesForm.last, "")}
      ${codesField("doc-codes-first", tr("Имя", "First name"), codesForm.first, "")}
      ${codesField("doc-codes-middle", tr("Отчество", "Middle name"), codesForm.middle, "")}
      ${codesField("doc-codes-father", tr("Имя отца", "Father's name"), codesForm.father, "")}
      <p>${esc(tr("если у человека нет отчества, пишется имя отца.", "if a person has no patronymic, the father's name is written."))}</p>
      ${codesField("doc-codes-date", tr("Дата рождения", "Date of birth"), codesForm.date, "16.07.2000")}
      <p class="pair-k">${tr("Прежние фамилия или имя", "Previous last name or first name")}</p>
      <p>${tr("При официальной смене расчёт делается отдельно на каждый вариант ФИО.", "If personal data changed officially, the calculation is made separately for each name.")}</p>
      ${codesField("doc-codes-prev-last", tr("Фамилия", "Surname"), codesForm.prevLast, "")}
      ${codesField("doc-codes-prev-first", tr("Имя", "First name"), codesForm.prevFirst, "")}
      ${codesField("doc-codes-prev-middle", tr("Отчество", "Middle name"), codesForm.prevMiddle, "")}
      <button class="btn solid" type="submit">${tr("Рассчитать код", "Calculate the code")}</button>
      <p id="doc-codes-status" class="reading-date">${esc(codesError)}</p>
      <div id="doc-codes-result" class="reading-stack">${renderCodesResult(codesResult)}</div>
    </form>`;
}

function readCodesForm() {
  const read = (id) => $(id)?.value.trim() || "";
  codesForm.last = read("#doc-codes-last");
  codesForm.first = read("#doc-codes-first");
  codesForm.middle = read("#doc-codes-middle");
  codesForm.father = read("#doc-codes-father");
  codesForm.date = read("#doc-codes-date");
  codesForm.prevLast = read("#doc-codes-prev-last");
  codesForm.prevFirst = read("#doc-codes-prev-first");
  codesForm.prevMiddle = read("#doc-codes-prev-middle");
}

function bindCodesForm() {
  $("#docCodesForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    readCodesForm();
    const status = $("#doc-codes-status");
    if (status) status.textContent = tr("Считаем код…", "Calculating the code…");
    const body = {
      last: codesForm.last,
      first: codesForm.first,
      middle: codesForm.middle,
      father_name: codesForm.father,
      date: codesForm.date,
    };
    if (codesForm.prevLast || codesForm.prevFirst || codesForm.prevMiddle) {
      body.previous = { last: codesForm.prevLast, first: codesForm.prevFirst, middle: codesForm.prevMiddle };
    }
    try {
      const response = await fetch("/api/codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok || !data.code) {
        codesResult = null;
        codesError = data.error || tr("Проверьте имя и дату.", "Check the name and the date.");
        if (status) status.textContent = codesError;
        const root = $("#doc-codes-result");
        if (root) root.innerHTML = "";
        return;
      }
      codesResult = data;
      codesError = "";
      if (status) status.textContent = "";
      const root = $("#doc-codes-result");
      if (root) root.innerHTML = renderCodesResult(data);
    } catch (err) {
      codesError = tr("Проверьте имя и дату.", "Check the name and the date.");
      if (status) status.textContent = codesError;
    }
  });
}

function renderReading(id) {
  const todayReady = id === "today" && (reading?.tabs?.today?.cards || []).length > 0;
  if (id === "codes") return renderCodesReading();
  if (id === "pair") return renderPairReading();
  if (reading?.foundation_only && id !== "passport" && !todayReady) {
    const names = {
      today: tr("Сегодня", "Today"),
      atlas: tr("Атлас", "Atlas"),
      pair: tr("Пара", "Pair"),
      brand: tr("Бренд", "Brand"),
      pdf: "PDF",
    };
    return `<article class="pair-card"><h2>${esc(names[id] || "")}</h2><p>${esc(tr("Этот раздел пока выключен. Основа сейчас — паспорт.", "This section is off for now. The passport is the basis."))}</p></article>`;
  }
  if (id === "today") return renderTodayReading();
  if (id === "passport") return renderPassportReading();
  if (id === "codes") return renderCodesReading();
  if (id === "atlas") return renderAtlas();
  if (id === "pair") return renderPairReading();
  if (id === "brand") return renderBrandReading();
  return renderPdfReading();
}

function docPerson(prefix) {
  const read = (part) => $(`#doc-${prefix}-${part}`)?.value.trim() || "";
  return { last: read("last"), first: read("first"), middle: read("middle"), date: read("date") };
}

function bindReading(id) {
  if (id === "codes") {
    bindCodesForm();
    return;
  }
  if (id === "atlas") {
    const root = $("#p-reading");
    if (atlas.detailId) {
      openAtlasCard(atlas.detailId);
    } else {
      paintAtlas();
      $("#atlas-q")?.addEventListener("input", (event) => {
        atlas.q = event.target.value;
        const clear = $("#atlas-clear");
        if (clear) clear.hidden = !event.target.value.trim();
        window.clearTimeout(atlasTimer);
        atlasTimer = window.setTimeout(() => paintAtlas(), 200);
      });
    }
    root?.addEventListener("click", (event) => {
      if (event.target.closest("#atlas-back")) {
        atlas.detailId = "";
        setTab("atlas");
        return;
      }
      if (atlas.detailId) return;
      if (event.target.closest("#atlas-clear")) {
        atlas.q = "";
        const input = $("#atlas-q");
        if (input) input.value = "";
        const clear = $("#atlas-clear");
        if (clear) clear.hidden = true;
        window.clearTimeout(atlasTimer);
        paintAtlas();
        return;
      }
      const pane = event.target.closest("[data-pane]");
      if (pane) {
        atlas.pane = pane.dataset.pane === "all" ? "all" : "mine";
        atlas.group = "";
        atlas.category = "";
        paintAtlas();
        return;
      }
      if (event.target.closest("[data-atlas-up]")) {
        const group = atlasCurrentGroup();
        if (atlas.category && group && (group.categories || []).length > 1) atlas.category = "";
        else {
          atlas.group = "";
          atlas.category = "";
        }
        paintAtlas();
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
      setTab("atlas");
    });
  }
  if (id === "passport") {
    $("#toc-back")?.addEventListener("click", () => setTab("passport", { chapter: null }));
    $$("#p-reading [data-chapter]").forEach((button) => {
      button.addEventListener("click", () => setTab("passport", { chapter: Number(button.dataset.chapter) }));
    });
  }
  if (id === "pair") {
    bindClosenessForm();
    $("#docPairForm")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const status = $("#doc-pair-status");
      if (status) status.textContent = tr("Собираем разбор…", "Assembling the reading…");
      try {
        const response = await fetch("/api/compatibility", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ person_1: docPerson("p1"), person_2: docPerson("p2") }),
        });
        const data = await response.json();
        if (!response.ok || !Array.isArray(data.axes) || data.axes.length < 3) {
          if (status) status.textContent = data.error || tr("Проверьте оба имени и обе даты.", "Check both names and both dates.");
          return;
        }
        if (status) status.textContent = "";
        const root = $("#doc-pair-cards");
        const titles = { path: tr("Путь", "Path"), emotional: tr("Эмоциональный резонанс", "Emotional resonance"), daily: tr("Быт и опора", "Home and support") };
        root.innerHTML = (data.axes || []).map((axis) => `<article class="pair-card reading-card">
            <h3>${esc(titles[axis.id] || axis.title || "")}</h3>
            ${readingBlock(tr("Как проявляется", "How it shows up"), axis.manifestation)}
            ${readingBlock(tr("Риски", "Risks"), axis.risks)}
            ${readingBlock(tr("Рекомендации", "Recommendations"), axis.recommendations)}
          </article>`).join("") + `<div class="form-actions"><button class="btn solid" id="docPairPdf" type="button">${tr("Скачать PDF-разбор пары", "Download the pair PDF")}</button></div>`;
        $("#docPairPdf")?.addEventListener("click", () => {
          if (!state.paid || !state.accessCode) {
            toast(tr("PDF-разбор пары открывается вместе с полным Паспортом Души.", "The pair PDF opens together with the full Soul Passport."), "err");
            setTab("pdf");
            return;
          }
          const first = docPerson("p1");
          const second = docPerson("p2");
          const query = new URLSearchParams({
            code: state.accessCode,
            p1_last: first.last, p1_first: first.first, p1_middle: first.middle, p1_date: first.date,
            p2_last: second.last, p2_first: second.first, p2_middle: second.middle, p2_date: second.date,
          });
          window.open("/api/compatibility/pdf?" + query.toString(), "_blank", "noopener");
        });
      } catch (err) {
        if (status) status.textContent = tr("Разбор сейчас не собрался.", "The reading could not be assembled.");
      }
    });
  }
  if (id === "brand") {
    $("#docBrandForm")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const status = $("#doc-brand-status");
      if (status) status.textContent = tr("Собираем код бренда…", "Assembling the brand code…");
      const read = (idName) => $("#" + idName)?.value.trim() || "";
      const founder = {
        last: read("doc-brand-last"),
        first: read("doc-brand-first"),
        middle: read("doc-brand-middle"),
        date: read("doc-brand-date"),
      };
      const body = { brand_name: read("doc-brand-name"), launch_date: read("doc-brand-launch") };
      if (founder.last && founder.first && founder.date) body.founder = founder;
      try {
        const response = await fetch("/api/brand", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await response.json();
        if (!response.ok || !data.positioning) {
          if (status) status.textContent = data.error || tr("Проверьте название и дату запуска.", "Check the name and the launch date.");
          return;
        }
        if (status) status.textContent = "";
        const launch = data.launch
          ? `<article class="pair-card reading-card"><h3>${tr("Энергия даты запуска", "Launch-date energy")}</h3><p>${esc(data.launch.date || "")}</p><p>${esc(data.launch.focus || "")}</p></article>`
          : "";
        const synergy = data.founder_synergy
          ? `<article class="pair-card reading-card"><h3>${tr("Синергия с основателем", "Synergy with the founder")}</h3><p>${esc(data.founder_synergy.summary || "")}</p></article>`
          : "";
        $("#doc-brand-cards").innerHTML = `
          <article class="pair-card reading-card"><h3>${tr("Позиционирование", "Positioning")}</h3><p>${esc(data.positioning || "")}</p></article>
          <article class="pair-card reading-card"><h3>${tr("Как монетизировать", "How to monetize")}</h3><p>${esc(data.monetization || "")}</p></article>
          <article class="pair-card reading-card"><h3>${tr("Риски", "Risks")}</h3><p>${esc(data.risks || "")}</p></article>
          ${launch}${synergy}`;
      } catch (err) {
        if (status) status.textContent = tr("Код бренда сейчас не собрался.", "The brand code could not be assembled.");
      }
    });
  }
  if (id === "pdf") {
    $("#docPdfDownload")?.addEventListener("click", () => {
      if (!state.paid || !state.accessCode) return;
      window.open("/mysoulpassport/pdf/" + state.accessCode, "_blank", "noopener");
    });
    $("#docCopyCard")?.addEventListener("click", () => {
      copyText(String(reading?.pay?.card || "").replace(/\s/g, ""), tr("Номер карты скопирован", "Card number copied"));
    });
    $("#docPdfBot")?.addEventListener("click", openBotPayment);
    $("#pdfPromo")?.addEventListener("submit", redeemPromo);
  }
}

async function loadReading() {
  readingError = "";
  if (!state.profile) {
    reading = null;
    return;
  }
  const res = await fetch("/mysoulpassport/narrative", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      last: state.profile.last,
      first: state.profile.first,
      middle: state.profile.middle || "",
      d: state.profile.d,
      m: state.profile.m,
      y: state.profile.y,
      code: state.accessCode || "",
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.reading) throw new Error(data.error || "reading");
  reading = data.reading;
  state.paid = !!data.paid;
}

function renderPassport() {
  if (state.profile) V = compute(state.profile);
  else V = null;
  if (V && V.error) V = null;
  renderBanner();
  const panel = $("#p-reading");
  if (!panel) return;
  if (!state.profile) {
    panel.innerHTML = `<div class="pad"><p class="lead">${tr("Подайте прошение — документ соберётся из фамилии, имени, отчества и даты.", "File a petition. The document is assembled from the surname, first name, middle name, and date.")}</p></div>`;
    return;
  }
  if (!reading) {
    panel.innerHTML = `<div class="pad"><p class="lead">${esc(readingError || tr("Документ собирается.", "The document is being assembled."))}</p></div>`;
    return;
  }
  panel.innerHTML = `<div class="pad reading-stack">${renderReading(readingTab)}</div>`;
  bindReading(readingTab);
}

function setTab(id, options = {}) {
  const next = READING_TABS.includes(id) ? id : "today";
  passportChapter = next === "passport" && options.chapter != null ? Number(options.chapter) : null;
  readingTab = next;
  $$("#passport .tab, .app-tab").forEach((t) => {
    const on = t.dataset.tab === readingTab;
    t.classList.toggle("on", on);
    t.setAttribute("aria-selected", on ? "true" : "false");
  });
  renderPassport();
}

function liveReadout() {
  const inp = readForm();
  const box = $("#liveBox");
  if (!box) return;
  if (!inp.last && !inp.first) {
    box.innerHTML = `<p class="formula">${tr("Числа появятся, когда в полях будут имя и дата.", "The numbers appear once the name and the date are in the fields.")}</p>`;
    return;
  }
  const p = compute(inp);
  if (p.error === "mixed") {
    box.innerHTML = `<p class="formula">${tr("Фамилия, имя и отчество должны быть в одном алфавите.", "Surname, first name, and middle name must use one alphabet.")}</p>`;
    return;
  }
  if (p.error) {
    box.innerHTML = `<p class="formula">${tr("Дата пока не собрана.", "The date is not assembled yet.")}</p>`;
    return;
  }
  const n = p.nums;
  const cells = [
    [tr("Физическое", "Physical"), `${n.physical} · ${planetName(n.physical)}`],
    [tr("Жизненная", "Life"), `${n.life} · ${planetName(n.life)}`],
    [tr("Высшее Я", "Higher Self"), `${n.higher} · ${planetName(n.higher)}`],
    [tr("Социальная", "Social"), `${n.social} · ${planetName(n.social)}`],
  ];
  box.innerHTML = `<div class="ro-grid">${cells.map(([k, v]) => `<div class="ro"><span>${esc(k)}</span><b style="font-size:22px">${esc(v)}</b></div>`).join("")}</div>`;
}

function readForm() {
  return {
    last: $("#iLast").value,
    first: $("#iFirst").value,
    middle: $("#iMiddle").value,
    d: Number($("#iDay").value),
    m: Number($("#iMonth").value),
    y: Number($("#iYear").value),
  };
}

function fillDateSelects(dayEl, monthEl, yearEl, selected) {
  if (!dayEl || dayEl.options.length) return;
  dayEl.innerHTML = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("");
  monthEl.innerHTML = MONTHS.map((name, i) => `<option value="${i + 1}">${name}</option>`).join("");
  const now = new Date().getFullYear();
  const years = [];
  for (let y = now; y >= 1920; y--) years.push(`<option value="${y}">${y}</option>`);
  yearEl.innerHTML = years.join("");
  if (selected) {
    dayEl.value = String(selected.d);
    monthEl.value = String(selected.m);
    yearEl.value = String(selected.y);
  } else {
    dayEl.value = "1";
    monthEl.value = "1";
    yearEl.value = "1990";
  }
}

function markField(id, bad) {
  const el = $("#" + id);
  if (el) el.classList.toggle("bad", bad);
}

function validate(inp, consent) {
  let ok = true;
  const letterRe = /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё'\-\s]{1,}$/;
  const lastOk = letterRe.test(inp.last.trim());
  const firstOk = letterRe.test(inp.first.trim());
  const middle = inp.middle.trim();
  const middleOk = !middle || letterRe.test(middle);
  markField("fLast", !lastOk);
  markField("fFirst", !firstOk);
  markField("fMiddle", !middleOk);
  const dateOk = validDate(inp.d, inp.m, inp.y) && inp.y <= new Date().getFullYear();
  markField("fDob", !dateOk);
  const consentEl = $("#fConsent");
  if (consentEl) consentEl.classList.toggle("bad", !consent);
  ok = lastOk && firstOk && middleOk && dateOk && consent;
  if (ok && scriptOf(`${inp.last} ${inp.first} ${inp.middle}`) === "mixed") {
    toast(tr("Нужен один алфавит: только кириллица или только латиница", "Use one alphabet: Cyrillic only, or Latin only"), "err");
    ok = false;
  }
  return ok;
}

function openModal(id) { const m = $("#" + id); if (m) m.classList.add("on"); }
function closeModal(id) { const m = $("#" + id); if (m) m.classList.remove("on"); }

function checkoutHTML() {
  if (EN) {
    return `<p class="lead">The button opens the bot with the name and date already filled in. Pay ${esc(OFFICE.price)} there with Telegram Stars. When the payment is confirmed, this page opens the full passport on its own, and the bot sends a return link.</p>
    <div class="form-actions">
      <button class="btn solid sm" type="button" id="payBotBtn">Open payment in the bot</button>
    </div>`;
  }
  return `<p class="lead">Кнопка откроет бота с уже введёнными именем и датой. Там останется перевести ${PRICE} и нажать «Я оплатил». Когда оплату подтвердят, эта страница откроет полный паспорт сама. В боте также придёт прямая ссылка.</p>
  <div class="meta-list" style="margin:14px 0">
    <div class="meta"><span>Сумма</span><b>${PRICE}</b></div>
    <div class="meta"><span>Банк</span><b>Сбербанк</b></div>
    <div class="meta"><span>Карта</span><b>${CARD_PRETTY}</b></div>
    <div class="meta"><span>Получатель</span><b>${RECIPIENT}</b></div>
  </div>
  <div class="form-actions">
    <button class="btn sm" type="button" data-copy="${CARD_RAW}" data-copy-msg="Номер карты скопирован">Скопировать карту</button>
    <button class="btn ghost sm" type="button" data-copy="${RECIPIENT}" data-copy-msg="Имя получателя скопировано">Скопировать получателя</button>
    <button class="btn solid sm" type="button" id="payBotBtn">Открыть оплату в боте</button>
  </div>`;
}

async function ensureAccessCode() {
  if (state.accessCode) return state.accessCode;
  if (!state.profile) return "";
  const res = await fetch("/mysoulpassport/handoff", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      last: state.profile.last,
      first: state.profile.first,
      middle: state.profile.middle || "",
      d: state.profile.d,
      m: state.profile.m,
      y: state.profile.y,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.code) throw new Error("handoff");
  state.accessCode = data.code;
  state.paid = false;
  save();
  watchAccess();
  return data.code;
}

async function redeemPromo(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const input = form.querySelector("input");
  const status = form.querySelector("p");
  if (!state.profile) {
    toast(tr("Сначала подайте прошение", "File a petition first"), "err");
    return;
  }
  try {
    await ensureAccessCode();
  } catch (err) {
    if (status) status.textContent = tr("Сначала подайте прошение.", "File a petition first.");
    return;
  }
  try {
    const res = await fetch("/mysoulpassport/promo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: state.accessCode, promo: input?.value || "" }),
    });
    const data = await res.json();
    if (!res.ok || !data.paid) {
      if (status) status.textContent = data.error || tr("Этот код не открывает паспорт.", "That code does not open the passport.");
      return;
    }
  } catch (err) {
    if (status) status.textContent = tr("Код сейчас не проверился.", "The code could not be checked.");
    return;
  }
  state.paid = false;
  await loadPaidPassport(tr("Полный паспорт открыт.", "The full passport is open."));
}

async function openBotPayment() {
  if (!state.profile) {
    toast(tr("Сначала подайте прошение", "File a petition first"), "err");
    return;
  }
  try {
    const res = await fetch("/mysoulpassport/handoff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        last: state.profile.last,
        first: state.profile.first,
        middle: state.profile.middle || "",
        d: state.profile.d,
        m: state.profile.m,
        y: state.profile.y,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.url || !data.code) throw new Error("handoff");
    state.accessCode = data.code;
    state.paid = false;
    save();
    watchAccess();
    window.open(data.url, "_blank", "noopener");
  } catch (e) {
    toast(tr("Не удалось открыть бота с этими данными", "The bot could not be opened with these details"), "err");
  }
}

function showBuy() {
  $("#coBody").innerHTML = checkoutHTML();
  openModal("checkout");
  $("#payBotBtn").addEventListener("click", openBotPayment);
}

let accessCheck = null;

async function refreshAccess() {
  if (!state.accessCode || state.paid) return;
  if (accessCheck) return accessCheck;
  accessCheck = loadPaidPassport().finally(() => { accessCheck = null; });
  return accessCheck;
}

async function loadPaidPassport(note) {
  if (!state.accessCode || state.paid) return;
  let data;
  try {
    const res = await fetch("/mysoulpassport/access/" + state.accessCode, { cache: "no-store" });
    data = await res.json();
  } catch (e) {
    return;
  }
  if (!data.paid || !data.reading) return;
  reading = data.reading;
  state.paid = true;
  if (data.profile) state.profile = data.profile;
  save();
  renderPassport();
  updateStatus();
  closeModal("checkout");
  toast(note || tr("Оплата подтверждена. Полный паспорт открыт.", "Payment confirmed. The full passport is open."), "ok");
  if (location.hash !== "#passport") location.hash = "#passport";
  if (accessTimer) {
    clearInterval(accessTimer);
    accessTimer = null;
  }
}

function watchAccess() {
  if (accessTimer || !state.accessCode || state.paid) return;
  accessTimer = setInterval(refreshAccess, 8000);
}

function copyText(value, okMsg) {
  const done = () => toast(okMsg || tr("Скопировано", "Copied"), "ok");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(value).then(done).catch(() => toast(value, "info"));
    return;
  }
  toast(value, "info");
}

function unit(seed, salt) {
  const n = Math.sin(seed * 0.017 + salt * 12.9898) * 43758.5453;
  return n - Math.floor(n);
}

function mandalaMarkup(seed, nums) {
  const life = nums ? nums.life : 6;
  const sym = 6 + (life % 3) * 2;
  const step = 360 / sym;
  const turn = unit(seed, 2) * 360;
  const petals = [];
  for (let i = 0; i < sym; i++) petals.push((turn + i * step).toFixed(2));
  const wave = (R, amp, n, phase) => {
    let d = "";
    for (let i = 0; i <= 180; i++) {
      const t = (i / 180) * Math.PI * 2;
      const r = R + amp * Math.sin(n * t + phase);
      d += (i ? "L" : "M") + (Math.cos(t) * r).toFixed(1) + " " + (Math.sin(t) * r).toFixed(1);
    }
    return d;
  };
  const petal = petals.map((rot) => `<path d="M0,-20 C9,-30 9,-46 0,-56 C-9,-46 -9,-30 0,-20 Z" transform="rotate(${rot})" fill="url(#petal)" stroke="#D9B56C" stroke-opacity=".7" stroke-width=".5"/>`).join("");
  const values = nums ? [nums.physical, nums.astral, nums.mental, nums.life, nums.egregor, nums.higher, nums.program, nums.social] : [];
  const nodes = values.map((value, i) => {
    const a = (-90 + i * 45) * Math.PI / 180;
    const r = 72 + (Number(value) / 9) * 28;
    return `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="1.7" fill="#E3C98F"/>`;
  }).join("");
  return `<svg viewBox="-130 -130 260 260" aria-hidden="true">
    <defs>
      <radialGradient id="aura"><stop offset="0" stop-color="#E3C98F" stop-opacity=".3"/><stop offset="1" stop-color="#E3C98F" stop-opacity="0"/></radialGradient>
      <linearGradient id="petal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9B56C" stop-opacity=".75"/><stop offset="1" stop-color="#D9B56C" stop-opacity="0"/></linearGradient>
    </defs>
    <circle r="128" fill="url(#aura)"/>
    <g fill="none" stroke="#E3C98F" stroke-width=".45" stroke-opacity=".42">${[0, 1, 2].map((k) => `<path d="${wave(63, 4.2, sym, k * 2.1 + unit(seed, 4) * 6.28)}" stroke="${k === 1 ? "#5FB3A8" : "#E3C98F"}"/>`).join("")}</g>
    <g>${petal}</g>
    <circle r="46" fill="none" stroke="#E3C98F" stroke-opacity=".28" stroke-width=".4" stroke-dasharray=".8 2.4"/>
    <circle r="17" fill="#141830" stroke="#E3C98F" stroke-width=".9"/>
    <g>${nodes}</g>
  </svg>`;
}

function stampMarkup(date) {
  const word = tr("ВЫДАН", "ISSUED");
  return `<svg viewBox="0 0 200 200" width="112" height="112" aria-hidden="true">
    <g fill="none" stroke="#8C2F39"><circle cx="100" cy="100" r="90" stroke-width="4"/><circle cx="100" cy="100" r="82" stroke-width="1.2"/></g>
    <text x="100" y="96" text-anchor="middle" fill="#8C2F39" font-family="Cormorant Garamond, serif" font-size="28" font-weight="600" letter-spacing="3">${esc(word)}</text>
    <text x="100" y="122" text-anchor="middle" fill="#8C2F39" font-family="JetBrains Mono, monospace" font-size="14" letter-spacing="1.5">${esc(date)}</text>
  </svg>`;
}

function showIssued() {
  const person = state.profile;
  if (!person) return;
  const layer = $("#issued");
  if (!layer) return;
  const calc = compute(person);
  const seed = hash([person.last, person.first, person.middle, person.d, person.m, person.y].join("|"));
  const serial = "PD" + String(seed % 1000000000).padStart(9, "0");
  $("#passKicker").textContent = tr("Внутренний Космос", "Inner Cosmos");
  $("#passWord").textContent = tr("Паспорт", "Passport");
  $("#passWord2").textContent = tr("души", "of the soul");
  $("#passNo").textContent = serial;
  $("#passMandala").innerHTML = mandalaMarkup(seed, calc && !calc.error ? calc.nums : null);
  $("#issuedStamp").innerHTML = stampMarkup(profileDate());
  $("#issuedKicker").textContent = tr("Паспорт выдан", "Passport issued");
  $("#issuedHello").innerHTML = tr("С возвращением домой, ", "Welcome home, ") + "<em>" + esc(person.first) + "</em>";
  $("#issuedNote").textContent = tr("Он собран из вашего имени и даты. Можно открыть его и читать по разделам.", "It is assembled from your name and date. Open it and read it section by section.");
  $("#issuedOpen").textContent = tr("Открыть паспорт", "Open the passport");
  layer.hidden = false;
  layer.classList.add("on");
}

function issue() {
  showIssued();
  loadReading()
    .catch(() => {
      readingError = tr("Документ сейчас не собрался. Подайте прошение ещё раз.", "The document could not be assembled. File the petition again.");
      toast(readingError, "err");
    })
    .finally(() => {
      renderPassport();
      updateStatus();
    });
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

function playSiteBook() {
  const layer = $("#book-open");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!layer || reduce || bookOpening || !state.profile) return;
  bookOpening = true;
  const person = state.profile;
  const kicker = layer.querySelector(".book-kicker");
  const title = layer.querySelector(".book-title");
  const owner = layer.querySelector(".book-owner");
  const when = layer.querySelector(".book-when");
  if (kicker) kicker.textContent = tr("Небесная канцелярия", "Heavenly Chancellery");
  if (title) title.textContent = tr("Паспорт Души", "Soul Passport");
  if (owner) owner.textContent = [person.last, person.first, person.middle].filter(Boolean).join(" ");
  if (when) when.textContent = profileDate();
  const cover = layer.querySelector(".book-cover3d");
  layer.style.opacity = "1";
  if (cover) cover.style.transform = "rotateY(0deg)";
  layer.hidden = false;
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
  turnCover(cover, 1400).then(() => fadeBook(layer, 520)).then(finish);
}

function openIssuedDocument() {
  if (location.hash !== "#passport") location.hash = "#passport";
  setTab("passport", { chapter: null });
  playSiteBook();
}

const PLACES = ["chancellery", "protocol", "registry", "passport", "access", "physical", "pair"];

function placeFromHash() {
  const id = location.hash.replace(/^#/, "");
  if (PLACES.includes(id)) return id;
  if (state.profile) return "passport";
  return window.matchMedia("(max-width: 720px)").matches ? "registry" : "chancellery";
}

function showPlace(id, mode) {
  let next = PLACES.includes(id) ? id : "chancellery";
  if (next === "protocol" && window.matchMedia("(max-width: 720px)").matches) next = "chancellery";
  $$("main > section").forEach((section) => section.classList.toggle("is-on", section.id === next));
  $$("#navlinks a").forEach((link) => link.classList.toggle("on", link.getAttribute("href") === "#" + next));
  const url = "#" + next;
  if (location.hash !== url) {
    if (mode === "quiet" || mode === "replace") history.replaceState(null, "", url);
    else location.hash = url;
  }
  window.scrollTo(0, 0);
}

function bindNav() {
  document.body.addEventListener("click", (event) => {
    const link = event.target.closest("a[href^='#']");
    if (!link) return;
    const id = link.getAttribute("href").slice(1);
    if (!PLACES.includes(id)) return;
    event.preventDefault();
    showPlace(id);
  });
  window.addEventListener("hashchange", () => showPlace(placeFromHash(), "quiet"));
  showPlace(placeFromHash(), "replace");
}

function sky() {
  const c = $("#sky");
  if (!c) return;
  const x = c.getContext("2d");
  let w = 0;
  let h = 0;
  let stars = [];
  let shoot = null;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SPEED = 0.085;
  function birth(far) {
    const angle = Math.random() * TAU;
    const reach = Math.pow(Math.random(), 0.62);
    return {
      x: Math.cos(angle) * reach,
      y: Math.sin(angle) * reach * 0.72,
      z: far ? 0.18 + Math.random() * 0.82 : 1,
      size: 0.35 + Math.random() * 1.15,
      tone: Math.random() < 0.07 ? "255,214,170" : Math.random() < 0.2 ? "186,206,255" : "244,246,255",
    };
  }
  function resize() {
    const dpr = Math.min(window.innerWidth < 720 ? 1.25 : 1.5, window.devicePixelRatio || 1);
    w = window.innerWidth;
    h = window.innerHeight;
    c.width = Math.floor(w * dpr);
    c.height = Math.floor(h * dpr);
    c.style.width = w + "px";
    c.style.height = h + "px";
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(480, Math.max(160, (w * h) / 5200)));
    stars = Array.from({ length: n }, () => birth(true));
    if (reduced) paint(performance.now());
  }
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.tx = e.clientX;
    pointer.ty = e.clientY;
  }, { passive: true });
  const seal = document.querySelector(".hero-seal");
  const slips = $$(".float-doc");
  let last = performance.now();
  let running = false;
  function paint(t) {
    const dt = Math.min(0.034, (t - last) / 1000 || 0.016);
    last = t;
    pointer.x += ((pointer.tx || w * 0.5) - pointer.x) * 0.04;
    pointer.y += ((pointer.ty || h * 0.46) - pointer.y) * 0.04;
    const drift = reduced ? 0 : Math.sin(t / 9000) * w * 0.03;
    const cx = w * 0.5 + (pointer.x - w * 0.5) * 0.06 + drift;
    const cy = h * 0.46 + (pointer.y - h * 0.46) * 0.05;
    x.clearRect(0, 0, w, h);
    stars.forEach((s) => {
      if (!reduced) s.z -= dt * SPEED * (0.65 + s.size * 0.2);
      if (s.z < 0.045) Object.assign(s, birth(false));
      const scale = 0.18 / s.z;
      const px = cx + s.x * w * scale;
      const py = cy + s.y * h * scale;
      if (px < -80 || py < -80 || px > w + 80 || py > h + 80) {
        Object.assign(s, birth(false));
        return;
      }
      const near = 1 - s.z;
      const radius = s.size * (0.45 + near * 2.4);
      const alpha = Math.min(0.92, 0.12 + near * 0.9);
      if (!reduced && s.z < 0.42) {
        const back = Math.min(0.98, s.z + dt * SPEED * 1.4);
        const backScale = 0.18 / back;
        x.strokeStyle = "rgba(" + s.tone + "," + (alpha * 0.55).toFixed(3) + ")";
        x.lineWidth = Math.max(0.6, radius * 0.7);
        x.lineCap = "round";
        x.beginPath();
        x.moveTo(cx + s.x * w * backScale, cy + s.y * h * backScale);
        x.lineTo(px, py);
        x.stroke();
      }
      x.fillStyle = "rgba(" + s.tone + "," + alpha.toFixed(3) + ")";
      x.beginPath();
      x.arc(px, py, Math.max(0.35, radius), 0, TAU);
      x.fill();
    });
    if (seal && !reduced) {
      const rx = (0.42 - pointer.y / h) * 16;
      const ry = (pointer.x / w - 0.62) * 20;
      seal.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
    }
    slips.forEach((el, i) => {
      if (reduced) return;
      const k = (i + 1) * 10;
      el.style.translate = ((pointer.x / w - 0.62) * k).toFixed(1) + "px " + ((pointer.y / h - 0.4) * k).toFixed(1) + "px";
    });
    x.globalAlpha = 1;
    if (!reduced) {
      if (!shoot && Math.random() < dt * 0.28) {
        shoot = { x: Math.random() * w * 0.8, y: Math.random() * h * 0.4, vx: 260 + Math.random() * 220, vy: 90 + Math.random() * 70, life: 0, max: 1.1 };
      }
      if (shoot) {
        shoot.life += dt;
        shoot.x += shoot.vx * dt;
        shoot.y += shoot.vy * dt;
        const k = 1 - shoot.life / shoot.max;
        if (k <= 0) shoot = null;
        else {
          const g = x.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 0.16, shoot.y - shoot.vy * 0.16);
          g.addColorStop(0, "rgba(255,240,200," + (k * 0.9) + ")");
          g.addColorStop(1, "rgba(255,240,200,0)");
          x.strokeStyle = g;
          x.lineWidth = 1.5;
          x.beginPath();
          x.moveTo(shoot.x, shoot.y);
          x.lineTo(shoot.x - shoot.vx * 0.16, shoot.y - shoot.vy * 0.16);
          x.stroke();
        }
      }
    }
    if (!reduced && !document.hidden) requestAnimationFrame(paint);
    else running = false;
  }
  function start() {
    if (reduced || running || document.hidden) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(paint);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });
  start();
  document.addEventListener("visibilitychange", start);
}

function guilloche() {
  const svg = $("#guilloche");
  if (!svg) return;
  const W = 1200;
  const H = 800;
  svg.setAttribute("viewBox", "0 0 " + W + " " + H);
  let paths = "";
  for (let k = 0; k < 7; k++) {
    let d = "";
    const R = 180 + k * 26;
    const r = 52 + k * 9;
    const dd = 90 + k * 17;
    for (let i = 0; i <= 720; i++) {
      const t = (i / 720) * TAU * 6;
      const px = W / 2 + (R - r) * Math.cos(t) + dd * Math.cos(((R - r) / r) * t);
      const py = H / 2 + (R - r) * Math.sin(t) - dd * Math.sin(((R - r) / r) * t);
      d += (i ? "L" : "M") + px.toFixed(1) + " " + py.toFixed(1);
    }
    paths += '<path d="' + d + '" fill="none" stroke="' + (k % 2 ? "#f0b429" : "#37e0f0") + '" stroke-width=".5" opacity="' + (0.5 - k * 0.05) + '"/>';
  }
  svg.innerHTML = paths;
}

function bindSound() {
  const b = $("#sndBtn");
  if (!b) return;
  let ctx = null;
  let master = null;
  let timer = null;
  let step = 0;
  const STEP = 0.92;
  const A4 = 432;
  function note(semitones) {
    return A4 * Math.pow(2, semitones / 12);
  }
  const PHRASE = [-4, 0, 3, 7, 5, 2, 3, 0, -2, -4, null, 3, 0, -4, null, null]
    .map((semitones) => semitones === null ? 0 : note(semitones));

  function tone(time, freq, dur, level, type) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(level, time + 0.045);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    o.connect(g);
    g.connect(master);
    o.start(time);
    o.stop(time + dur + 0.06);
  }

  function play(time, freq) {
    if (!freq) return;
    tone(time, freq, 1.85, 0.07, "sine");
    tone(time, freq * 2, 1.2, 0.016, "triangle");
  }

  function tick() {
    if (!ctx || b.dataset.on !== "1") return;
    play(ctx.currentTime + 0.05, PHRASE[step % PHRASE.length]);
    step += 1;
    timer = window.setTimeout(tick, STEP * 1000);
  }

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
    const root = note(-16);
    [root, root * 3 / 2].forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.value = i ? 0.018 : 0.03;
      o.connect(g);
      g.connect(master);
      o.start();
    });
    return true;
  }

  function set(on) {
    state.sound = on;
    save();
    b.dataset.on = on ? "1" : "0";
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", tr("Звук канцелярии: ", "Chancellery sound: ") + (on ? tr("включён", "on") : tr("выключен", "off")));
    if (on) {
      if (!ensure()) return;
      if (ctx.state === "suspended") ctx.resume();
      master.gain.setTargetAtTime(0.42, ctx.currentTime, 0.7);
      if (!timer) tick();
      return;
    }
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    if (ctx && master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
  }
  b.addEventListener("click", () => set(b.dataset.on !== "1"));
}

function bindPhysical() {
  const obj = $("#physObj");
  if (!obj) return;
  obj.addEventListener("pointermove", (e) => {
    const r = obj.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    obj.style.transform = "rotateY(" + (x * 16).toFixed(2) + "deg) rotateX(" + (-y * 12).toFixed(2) + "deg)";
  });
  obj.addEventListener("pointerleave", () => { obj.style.transform = ""; });
}

function clock() {
  const el = $("#clockTxt");
  if (!el) return;
  const tick = () => {
    el.textContent = new Date().toLocaleTimeString(EN ? "en-GB" : "ru-RU", { hour: "2-digit", minute: "2-digit" });
  };
  tick();
  setInterval(tick, 30000);
}

function solstice() {
  const now = new Date();
  let target = new Date(now.getFullYear(), 11, 21, 12, 0, 0);
  if (target < now) target = new Date(now.getFullYear() + 1, 11, 21, 12, 0, 0);
  const diff = target - now;
  const day = Math.floor(diff / 86400000);
  const hour = Math.floor((diff / 3600000) % 24);
  const min = Math.floor((diff / 60000) % 60);
  const sec = Math.floor((diff / 1000) % 60);
  const set = (id, v) => { const n = $("#" + id); if (n) n.textContent = String(v); };
  set("cdD", day);
  set("cdH", pad(hour));
  set("cdM", pad(min));
  set("cdS", pad(sec));
}

function renderWaitlist() {
  const box = $("#wlBox");
  if (!box) return;
  if (state.waitlist) {
    box.innerHTML = `<div class="wl-done"><div class="wl-num">${esc(state.waitlist.no)}</div><div><b>${tr("Вы в листе ожидания", "You are on the waiting list")}</b><p class="formula">${esc(state.waitlist.email)}</p></div></div>`;
    return;
  }
  box.innerHTML = `<p class="formula" style="margin-bottom:10px">${tr("Номер в очереди сохранится только в этом браузере.", "The place in the queue is kept only in this browser.")}</p>
    <form class="wl-form" id="wlForm"><input id="wlEmail" type="email" placeholder="${tr("почта для очереди", "email for the queue")}" required><button class="btn sm" type="submit">${tr("Встать в лист", "Join the list")}</button></form>`;
  $("#wlForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#wlEmail").value.trim();
    if (!email.includes("@")) return;
    const no = String(100 + (Math.abs(hash(email)) % 200)).padStart(3, "0");
    state.waitlist = { email, no };
    save();
    renderWaitlist();
    toast(tr("Номер в очереди сохранён в браузере", "Your place in the queue is saved in this browser"), "ok");
  });
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function faq() {
  const items = [
    [tr("Это гороскоп?", "Is this a horoscope?"), tr("Нет. Документ собирается из имени и даты рождения. Это инструмент самопознания, не предсказание.", "No. The document is assembled from the name and the date of birth. It is a tool of self-knowledge, not a prediction.")],
    [tr("Что открыто сразу?", "What is open at once?"), tr("Вкладка «Сегодня», ядро паспорта, форма пары и код бренда. Остальные слои и PDF открываются после подтверждения оплаты.", "The Today tab, the core of the passport, the pair form, and the brand code. The remaining layers and the PDF open after payment is confirmed.")],
    [tr("Где пара и бренд?", "Where are the pair and the brand?"), tr("Во вкладках документа. Совместимость пары также собрана отдельным окном ниже на странице.", "In the document tabs. Pair compatibility is also collected in a separate window further down the page.")],
    [tr("Где хранятся данные?", "Where is the data kept?"), tr("Имя и дата остаются в этом браузере. На сервер они уходят, чтобы собрать текст паспорта.", "The name and the date stay in this browser. They are sent to the server to assemble the passport text.")],
  ];
  const root = $("#faq");
  if (!root) return;
  root.innerHTML = items.map(([q, a]) => `<div class="qa"><button type="button">${esc(q)}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg></button><div class="a"><div><p>${esc(a)}</p></div></div></div>`).join("");
}

function pairPerson(prefix) {
  return {
    last: $("#" + prefix + "Last").value,
    first: $("#" + prefix + "First").value,
    middle: $("#" + prefix + "Middle").value,
    d: Number($("#" + prefix + "Day").value),
    m: Number($("#" + prefix + "Month").value),
    y: Number($("#" + prefix + "Year").value),
  };
}

function renderPairCards(report) {
  const root = $("#pairResult");
  if (!root) return;
  const titles = {
    path: tr("Путь", "Path"),
    emotional: tr("Эмоциональный резонанс", "Emotional resonance"),
    daily: tr("Быт и опора", "Home and support"),
  };
  const how = tr("Как проявляется", "How it shows up");
  const risks = tr("Риски", "Risks");
  const advice = tr("Рекомендации", "Recommendations");
  const cards = (report.axes || []).map((axis) => `<article class="pair-card">
      <h3>${esc(titles[axis.id] || axis.title || "")}</h3>
      <p class="pair-k">${esc(how)}</p><p>${esc(axis.manifestation || "")}</p>
      <p class="pair-k">${esc(risks)}</p><p>${esc(axis.risks || "")}</p>
      <p class="pair-k">${esc(advice)}</p><p>${esc(axis.recommendations || "")}</p>
    </article>`).join("");
  root.hidden = false;
  root.innerHTML = `${cards}<div class="form-actions"><button class="btn solid" id="pairPdf" type="button">${tr("Скачать PDF-разбор пары", "Download the pair PDF")}</button><button class="btn ghost" id="pairShare" type="button">${tr("Поделиться разбором пары", "Share the pair reading")}</button></div>`;
  $("#pairPdf").addEventListener("click", () => {
    if (!state.paid || !state.accessCode) {
      toast(tr("PDF-разбор пары открывается вместе с полным Паспортом Души.", "The pair PDF opens together with the full Soul Passport."), "err");
      return;
    }
    const first = pairPerson("p1");
    const second = pairPerson("p2");
    const query = new URLSearchParams({
      code: state.accessCode,
      p1_last: first.last,
      p1_first: first.first,
      p1_middle: first.middle || "",
      p1_d: first.d,
      p1_m: first.m,
      p1_y: first.y,
      p2_last: second.last,
      p2_first: second.first,
      p2_middle: second.middle || "",
      p2_d: second.d,
      p2_m: second.m,
      p2_y: second.y,
    });
    window.open("/api/compatibility/pdf?" + query.toString(), "_blank", "noopener");
  });
  $("#pairShare").addEventListener("click", async () => {
    const text = report.share_text || report.share_summary || "";
    const link = report.bot_url || OFFICE.botUrl || "";
    if (navigator.share) {
      try {
        await navigator.share({ text, url: link });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast(tr("Текст разбора скопирован", "The reading text is copied."));
    } catch (err) {
      toast(tr("Не удалось скопировать текст", "The text could not be copied."), "err");
    }
  });
}

function bindPair() {
  const form = $("#pairForm");
  if (!form) return;
  fillDateSelects($("#p1Day"), $("#p1Month"), $("#p1Year"), state.profile || null);
  fillDateSelects($("#p2Day"), $("#p2Month"), $("#p2Year"), null);
  if (state.profile) {
    $("#p1Last").value = state.profile.last || "";
    $("#p1First").value = state.profile.first || "";
    $("#p1Middle").value = state.profile.middle || "";
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = $("#pairSubmit");
    button.disabled = true;
    try {
      const response = await fetch("/api/compatibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ person_1: pairPerson("p1"), person_2: pairPerson("p2") }),
      });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data.axes) || data.axes.length < 3) {
        toast(data.error || tr("Проверьте оба имени и обе даты.", "Check both names and both dates."), "err");
        return;
      }
      const empty = data.axes.some((axis) => !axis.manifestation || !axis.risks || !axis.recommendations);
      if (empty) {
        toast(tr("Разбор собрался не полностью.", "The reading came back incomplete."), "err");
        return;
      }
      renderPairCards(data);
      $("#pairResult").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      toast(tr("Разбор сейчас не собрался.", "The reading could not be assembled."), "err");
    } finally {
      button.disabled = false;
    }
  });
}

function bind() {
  $("#regForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = readForm();
    if (!validate(inp, $("#iConsent").checked)) return;
    state.profile = inp;
    state.paid = false;
    state.accessCode = null;
    save();
    issue();
  });
  $("#issuedOpen").addEventListener("click", () => {
    const layer = $("#issued");
    layer.classList.remove("on");
    layer.hidden = true;
    showPlace("passport");
    setTab("passport", { chapter: null });
  });
  ["iLast", "iFirst", "iMiddle", "iDay", "iMonth", "iYear"].forEach((id) => {
    $("#" + id).addEventListener("input", liveReadout);
    $("#" + id).addEventListener("change", liveReadout);
  });
  $("#fillSample").addEventListener("click", () => {
    $("#iLast").value = EN ? "Maleev" : "Малеев";
    $("#iFirst").value = EN ? "Egor" : "Егор";
    $("#iMiddle").value = EN ? "Olegovich" : "Олегович";
    $("#iDay").value = "18";
    $("#iMonth").value = "5";
    $("#iYear").value = "1997";
    liveReadout();
  });
  $("#openDocumentBtn")?.addEventListener("click", (event) => {
    if (!state.profile || !reading) return;
    event.preventDefault();
    openIssuedDocument();
  });
  $("#navCta").addEventListener("click", () => {
    if (!state.profile) location.hash = "#registry";
    else if (!state.paid) showBuy();
    else location.hash = "#passport";
  });
  $("#buyBtn").addEventListener("click", showBuy);
  document.body.addEventListener("click", (e) => {
    const copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) copyText(copyBtn.dataset.copy, copyBtn.dataset.copyMsg);
    const tab = e.target.closest(".tab, .app-tab");
    if (tab) {
      if (!state.profile) {
        showPlace("registry");
        return;
      }
      setTab(tab.dataset.tab);
      showPlace("passport");
    }
    const qa = e.target.closest(".qa > button");
    if (qa) qa.parentElement.classList.toggle("open");
    const act = e.target.closest("[data-act]");
    if (!act) return;
    if (act.dataset.act === "buy") showBuy();
    if (act.dataset.act === "reading-pdf") setTab("pdf");
    if (act.dataset.act === "toggle") {
      const card = act.closest(".sphere");
      if (!card || card.classList.contains("locked")) return;
      const opened = card.classList.toggle("open");
      act.setAttribute("aria-expanded", opened ? "true" : "false");
    }
  });
  document.body.addEventListener("submit", (e) => {
    if (e.target.id !== "keyForm") return;
    e.preventDefault();
    const other = compute({
      last: $("#kLast").value,
      first: $("#kFirst").value,
      middle: $("#kMiddle").value,
      d: Number($("#kDay").value),
      m: Number($("#kMonth").value),
      y: Number($("#kYear").value),
    });
    const out = $("#keyOut");
    if (other.error) {
      out.innerHTML = `<p>${other.error === "mixed" ? tr("В втором имени смешаны алфавиты.", "The second name mixes two alphabets.") : tr("Проверьте дату второго человека.", "Check the second person's date.")}</p>`;
      return;
    }
    out.innerHTML = pairReport(other);
  });
  $("#newBtn").addEventListener("click", () => openModal("confirm"));
  $("#cfYes").addEventListener("click", () => {
    state.profile = null;
    state.paid = false;
    state.accessCode = null;
    reading = null;
    readingError = "";
    passportChapter = null;
    save();
    closeModal("confirm");
    setTab("today");
    updateStatus();
    location.hash = "#registry";
  });
  $("#cfNo").addEventListener("click", () => closeModal("confirm"));
  $("#cfClose").addEventListener("click", () => closeModal("confirm"));
  $("#coClose").addEventListener("click", () => closeModal("checkout"));
  $("#shareBtn").addEventListener("click", async () => {
    if (!state.profile) { toast(tr("Сначала подайте прошение", "File a petition first"), "err"); return; }
    const q = new URLSearchParams({
      last: state.profile.last,
      first: state.profile.first,
      middle: state.profile.middle || "",
      d: state.profile.d,
      m: state.profile.m,
      y: state.profile.y,
    });
    const url = `${location.origin}${location.pathname}?${q.toString()}#passport`;
    try {
      await navigator.clipboard.writeText(url);
      toast(tr("Ссылка скопирована", "Link copied"), "ok");
    } catch (e) {
      toast(url, "info", 7000);
    }
  });
  $("#pdfBtn").addEventListener("click", () => {
    if (state.paid && state.accessCode) {
      window.open("/mysoulpassport/pdf/" + state.accessCode, "_blank", "noopener");
      return;
    }
    toast(tr("Полный PDF открывается в браузере после оплаты", "The full PDF opens in the browser after payment"), "info");
    if (EN) setTab("pdf");
    else openBotPayment();
  });
  $("#promoForm")?.addEventListener("submit", redeemPromo);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeModal("checkout"); closeModal("confirm"); }
  });
}

function accessFromQuery() {
  const code = new URLSearchParams(location.search).get("access") || "";
  if (!/^[0-9a-f]{12}$/.test(code)) return;
  state.accessCode = code;
  state.paid = false;
  save();
}

function fromQuery() {
  const q = new URLSearchParams(location.search);
  if (!q.get("last") || !q.get("first")) return;
  const inp = {
    last: q.get("last"),
    first: q.get("first"),
    middle: q.get("middle") || "",
    d: Number(q.get("d")),
    m: Number(q.get("m")),
    y: Number(q.get("y")),
  };
  if (compute(inp).error) return;
  state.profile = inp;
  save();
}

function setText(sel, value) {
  const el = $(sel);
  if (el) el.textContent = value;
}

function applyEnglishPage() {
  if (!EN) return;
  $$("[data-tab='atlas']").forEach((el) => { el.hidden = true; });
  document.documentElement.lang = "en";
  document.title = "Soul Passport · Heavenly Chancellery";
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", "The Heavenly Chancellery issues a Soul Passport: today's rhythm, seven chapters, and a PDF.");
  setText(".brand-txt b", "Soul Passport");
  setText(".brand-txt span", "Heavenly Chancellery");
  $("#navlinks").setAttribute("aria-label", "Sections");
  ["Chancellery", "Protocol", "Petition", "Passport", "Access", "Physical"].forEach((name, i) => {
    const link = $$("#navlinks a")[i];
    if (link) link.textContent = name;
  });
  setText("#chancellery .eyebrow", "Registry of souls · desk VII · petition window");
  const titleWord = $("#chancellery .l1:not(.l2) span");
  if (titleWord) titleWord.textContent = "Soul";
  setText("#chancellery .l2 em", "Passport");
  setText(".hero-sub", "A document issued once — and for life.");
  setText(".hero-p", "A name and a date of birth become a document: today's rhythm, seven passport layers, pair compatibility, a brand code, and a PDF. Not a prediction and not a horoscope — a tool of self-knowledge.");
  const heroBtns = $$("#chancellery .hero-cta a");
  if (heroBtns[0]) heroBtns[0].textContent = "File a petition";
  if (heroBtns[1]) heroBtns[1].textContent = "Open the document";
  const chips = $$("#chancellery .hero-meta .chip");
  if (chips[0]) chips[0].lastChild.textContent = " Registry open";
  if (chips[1]) chips[1].firstChild.textContent = "Records: ";
  if (chips[2]) chips[2].firstChild.textContent = "Chancellery time: ";
  const sealA = document.querySelector('textPath[href="#sealPathA"]');
  if (sealA) sealA.textContent = "ISSUED FOR LIFE · HEAVENLY CHANCELLERY · ISSUED FOR LIFE · HEAVENLY CHANCELLERY · ";
  const sealB = document.querySelector('textPath[href="#sealPathB"]');
  if (sealB) sealB.textContent = "NAME · DATE · SEVEN CHAPTERS · RHYTHMS · RESONANCE · NAME · DATE · ";
  const sealC = document.querySelector('textPath[href="#sealPathC"]');
  if (sealC) sealC.textContent = "EDITION OF 300 · NAME ENGRAVED · SOLSTICE · ";
  $$(".float-doc").forEach((el, i) => {
    const copy = [
      ["FORM 7-Δ", "petition for issue"],
      ["MARK", "term: ∞"],
      ["EDITION 300", "physical passport"],
    ][i];
    if (!copy) return;
    const b = $("b", el);
    if (b) b.textContent = copy[0];
    el.lastChild.textContent = copy[1];
  });
  setText("#protocol .eyebrow", "Issue protocol");
  const protoH = $("#protocol h2");
  if (protoH) protoH.innerHTML = "Four windows<br><em>of one chancellery</em>";
  const steps = $$("#protocol .step");
  const stepCopy = [
    ["Window 01", "Free", "Petition", "Surname, first name, middle name, and date of birth. No email and no password."],
    ["Window 02", "Instant", "Calculation", ["Today's rhythm and the first chapter of the passport open at once.", "The other chapters wait until payment is confirmed."]],
    ["Window 03", "Basic version", "Document in hand", "Five tabs: Today, Passport, Pair, Brand, and PDF. The pair and the brand are assembled at once."],
    ["Window 04", "One payment", "Full access", "After confirmation in Telegram the remaining layers and the PDF open on the site. The same reading is in the bot and in the app."],
  ];
  steps.forEach((step, i) => {
    const row = stepCopy[i];
    if (!row) return;
    const bits = $$(".step-i span", step);
    if (bits[0]) bits[0].textContent = row[0];
    if (bits[1]) bits[1].textContent = row[1];
    const h = $("h3", step);
    if (h) h.textContent = row[2];
    const texts = Array.isArray(row[3]) ? row[3] : [row[3]];
    $$("p", step).forEach((p, n) => {
      if (texts[n]) p.textContent = texts[n];
    });
  });
  setText("#registry .eyebrow", "Reception window · form 7-Δ");
  const regH = $("#registry h2");
  if (regH) regH.innerHTML = "Petition for a <em>Soul Passport</em>";
  setText("#registry .lead", "As in your official document.");
  setText("#registry h3", "Application");
  const formNote = $("#registry .form-head p");
  if (formNote) formNote.textContent = "Every field is checked here";
  setText("#fLast label", "Surname");
  setText("#fFirst label", "First name");
  const midLabel = $("#fMiddle label");
  if (midLabel) midLabel.innerHTML = "Middle name <span>— if you have one</span>";
  setText("#fDob label", "Date of birth");
  const consent = $("#fConsent span");
  if (consent) consent.textContent = "I understand that a Soul Passport is a tool of self-reflection, not a prediction and not medical advice.";
  const actions = $$("#regForm .form-actions .btn");
  if (actions[0]) actions[0].textContent = "File a petition";
  if (actions[1]) actions[1].textContent = "Example: Maleev";
  const formNo = $(".form-no");
  if (formNo) formNo.innerHTML = "FORM 7-Δ<br>REGISTRY OF SOULS<br><span id=\"formDate\">—</span>";
  setText("#fLast .err", "Enter the surname in letters");
  setText("#fFirst .err", "Enter the first name in letters");
  setText("#fMiddle .err", "Letters, a space, and a hyphen only");
  setText("#fDob .err", "Choose a real date");
  ["Day", "Month", "Year"].forEach((name, i) => {
    const sel = [$("#iDay"), $("#iMonth"), $("#iYear")][i];
    if (sel) sel.setAttribute("aria-label", name);
  });
  $("#sndBtn").setAttribute("aria-label", "Chancellery sound: off");
  $("#iLast").placeholder = "Maleev";
  $("#iFirst").placeholder = "Egor";
  $("#iMiddle").placeholder = "Olegovich";
  setText("#passport .eyebrow", "Issue of the document");
  const passH = $("#passport h2");
  if (passH) passH.innerHTML = "Your <em>Soul Passport</em>";
  const tabNames = { today: "Today", passport: "Passport", codes: "Codes", pair: "Pair", brand: "Brand", pdf: "PDF" };
  $$("#passport .tab").forEach((tab) => {
    if (tabNames[tab.dataset.tab]) tab.textContent = tabNames[tab.dataset.tab];
  });
  $$(".app-tab").forEach((tab) => {
    const label = tab.querySelector("span");
    if (label && tabNames[tab.dataset.tab]) label.textContent = tabNames[tab.dataset.tab];
  });
  setText("#pdfBtn", "PDF");
  const promo = $("#promoForm");
  if (promo) {
    promo.hidden = false;
    const label = $("label", promo);
    const input = $("input", promo);
    const button = $("button", promo);
    if (label) label.textContent = "Promo code";
    if (input) input.placeholder = "egor";
    if (button) button.textContent = "Open the passport";
  }
  setText("#shareBtn", "Link");
  setText("#newBtn", "New petition");
  setText("#access .eyebrow", "Chancellery till");
  const accH = $("#access h2");
  if (accH) accH.innerHTML = "One payment. <em>Site, bot, and app.</em>";
  const accLead = $("#access .lead");
  if (accLead) accLead.textContent = `One payment of ${OFFICE.price}. The button opens the bot with the name and date already filled in. Telegram Stars confirms it there. When the payment is confirmed, the remaining passport layers and the PDF open on this page.`;
  ["On the site", "In the bot", "In the app"].forEach((name, i) => {
    const card = $$("#access .unlock")[i];
    if (!card) return;
    const b = $("b", card);
    if (b) b.textContent = name;
  });
  const unlockText = [
    "Today, the core of the passport, the pair, and the brand are open at once. After confirmation — the remaining layers and the PDF.",
    "The same reading and the PDF arrive in Telegram when the payment is confirmed.",
    "The same five tabs: Today, Passport, Pair, Brand, and PDF.",
  ];
  $$("#access .unlock span").forEach((el, i) => { if (unlockText[i]) el.textContent = unlockText[i]; });
  setText(".price-tag", "Full access · once");
  setText(".price-sub", "Telegram Stars · paid in the bot");
  $$("#access .incl li span").forEach((el, i) => {
    const lines = [
      "Today's rhythm: the stage, the year, the month, and the day",
      "The core at once, the remaining layers after confirmation",
      "Pair compatibility and the brand code",
      "Risks and recommendations on the open cards",
      "A PDF in the browser after confirmation",
      "The same tabs in the Telegram app",
    ];
    if (lines[i]) el.textContent = lines[i];
  });
  const payMeta = $("#access .price-card .meta-list");
  const payCopies = $("#access .price-card .form-actions");
  if (payMeta) payMeta.remove();
  if (payCopies) payCopies.remove();
  setText("#buyBtn", "Open my Soul Passport");
  const heads = $$(".cmp th");
  ["Section", "On the site", "In the bot"].forEach((name, i) => { if (heads[i]) heads[i].textContent = name; });
  const rows = [
    ["Today's rhythm", "at once", "yes"],
    ["The core, the pair, and the brand", "at once", "yes"],
    ["The remaining passport layers", "after confirmation", "after confirmation"],
    ["PDF", "in the browser", "after confirmation"],
  ];
  $$(".cmp tbody tr").forEach((tr, i) => {
    const cells = rows[i];
    if (!cells) return;
    $$("td", tr).forEach((td, j) => { td.textContent = cells[j]; });
  });
  setText("#physical .eyebrow", "Special desk · closed edition");
  const physH = $("#physical h2");
  if (physH) physH.innerHTML = "Physical <em>Soul Passport</em>";
  const physLead = $("#physical .lead");
  if (physLead) physLead.textContent = "An edition of 300. The queue opens toward the winter solstice. The number is kept only in this browser.";
  setText("#physical .k", "Edition of 300");
  setText("#physical .t", "Soul Passport");
  setText("#physical .s", "Leather · brass · embossing · 300 g/m²");
  setText("#physical h3", "Until the winter solstice");
  ["days", "hours", "minutes", "seconds"].forEach((name, i) => {
    const label = $$("#physical .cd span")[i];
    if (label) label.textContent = name;
  });
  const specs = [
    ["Cover", "embossing, the personal numbers of the passport"],
    ["Block", "spreads for the seven chapters"],
    ["Insert", "a map of the seven-year cycles"],
    ["Number", "001–300 in the owners' register"],
  ];
  $$("#physical .spec-list li").forEach((li, i) => {
    const row = specs[i];
    if (!row) return;
    const b = $("b", li);
    const span = $("span", li);
    if (b) b.textContent = row[0];
    if (span) span.textContent = row[1];
  });
  const pairH = $("#pair h2");
  if (pairH) pairH.innerHTML = "Pair <em>compatibility</em>";
  setText("#pairEyebrow", "Pair window · form 7-Σ");
  setText("#pairLead", "Two names and two dates. Three cards: path, emotional resonance, home and support.");
  setText("#pairYou", "You");
  setText("#pairThem", "The other person");
  setText("#pairSubmit", "Assemble the reading");
  $$("#pair .field label").forEach((el, i) => {
    const copy = ["Surname", "First name", "Middle name ", "Date of birth", "Surname", "First name", "Middle name ", "Date of birth"][i];
    if (!copy) return;
    if (el.firstChild && el.firstChild.nodeType === Node.TEXT_NODE) el.firstChild.textContent = copy;
  });
  $("#p2Last").placeholder = "Brown";
  $("#p2First").placeholder = "Anna";
  $("#p2Middle").placeholder = "Marie";
  $$("footer h5").forEach((el, i) => {
    el.textContent = ["Heavenly Chancellery", "Windows", "Order"][i] || el.textContent;
  });
  const footP = $("footer p");
  if (footP) footP.textContent = "A Soul Passport is a tool of self-knowledge. It is not a prediction and not medical, legal, or financial advice.";
  const footLinks = $$("footer .foot a");
  ["File a petition", "Document", "Access", "Physical edition", "Compatibility", "Protocol", "Bot"].forEach((name, i) => {
    if (footLinks[i]) footLinks[i].textContent = name;
  });
  const botLink = $$("footer a[href*='t.me']")[0];
  if (botLink && OFFICE.botUrl) botLink.href = OFFICE.botUrl;
  const footB = $$(".foot-b span");
  if (footB[0]) footB[0].textContent = "The name stays in the browser";
  if (footB[1]) footB[1].textContent = "Registry of souls · desk VII";
  setText("#issuing .iss-sub", "The chancellery is calculating");
  setText("#issuing h3", "The passport is being assembled");
  ["Letters of the name", "Seven layers", "Today's rhythm", "Document"].forEach((name, i) => {
    const span = $$("#issSteps span")[i];
    if (span) span.textContent = name;
  });
  setText("#issSkip", "Skip");
  $("#issuing").setAttribute("aria-label", "Assembling the document");
  setText("#checkout .modal-h b", "Till");
  $("#checkout").setAttribute("aria-label", "Payment");
  $("#coClose").setAttribute("aria-label", "Close");
  setText("#confirm .modal-h b", "New petition");
  $("#confirm").setAttribute("aria-label", "New petition");
  $("#cfClose").setAttribute("aria-label", "Close");
  const confirmLead = $("#confirm .lead");
  if (confirmLead) confirmLead.textContent = "The current document will be erased from this browser.";
  setText("#cfYes", "Start again");
  setText("#cfNo", "Keep it");
  setText(".scroll-cue span", "Below");
}

async function main() {
  applyEnglishPage();
  load();
  fromQuery();
  accessFromQuery();
  state.paid = false;
  await refreshAccess();
  if (state.profile && !reading) {
    try { await loadReading(); }
    catch (e) { readingError = tr("Документ сейчас не собрался. Подайте прошение ещё раз.", "The document could not be assembled. File the petition again."); }
  }
  try {
    const res = await fetch("content.json");
    CONTENT = await res.json();
  } catch (e) {
    toast(tr("Тексты сфер не загрузились. Числа всё равно считаются.", "The sphere texts did not load. The numbers are still calculated."), "err");
  }
  fillDateSelects($("#iDay"), $("#iMonth"), $("#iYear"), state.profile || null);
  bindPair();
  if (state.profile) {
    $("#iLast").value = state.profile.last || "";
    $("#iFirst").value = state.profile.first || "";
    $("#iMiddle").value = state.profile.middle || "";
    $("#iConsent").checked = true;
  }
  $("#formDate").textContent = new Date().toLocaleDateString(EN ? "en-GB" : "ru-RU");
  $("#priceVal").textContent = EN ? OFFICE.price : PRICE;
  faq();
  bind();
  bindNav();
  bindSound();
  bindPhysical();
  guilloche();
  sky();
  clock();
  solstice();
  setInterval(solstice, 1000);
  renderWaitlist();
  liveReadout();
  setTab(state.profile ? "passport" : "today");
  updateStatus();
  watchAccess();
  window.addEventListener("focus", refreshAccess);
  window.addEventListener("pageshow", refreshAccess);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshAccess();
  });
  const reveals = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) en.target.classList.add("in"); });
    }, { threshold: 0.15 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }
}

const api = { compute, reduceNumber, planetName };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof document !== "undefined") main();
