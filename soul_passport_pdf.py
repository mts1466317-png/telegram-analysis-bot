# -*- coding: utf-8 -*-
"""Стандартный PDF «Паспорт души»: портрет, паспорт и личные коды.

Портрет без имени, даты и расчёта. Паспорт — девять глав с описаниями.
Коды — фамилия, имя, отчество, девять цифр, раскрытое личное число,
главная задача и все этапы с возрастами и полными описаниями подзадач.
Личный год, личный месяц и отдельная таблица подзадач в документ не входят.
"""

from __future__ import annotations

import re
from datetime import date
from html import escape
from pathlib import Path

from portrait_narrative import portrait_from_calc
import soul_codes

_LEAD_IDENTITY = re.compile(
    r"^.{1,80}?\s*\(\d{2}\.\d{2}\.\d{4}\)\s+",
    re.UNICODE,
)
_DATE = re.compile(r"\b\d{2}\.\d{2}\.\d{4}\b")

PHYSICAL_NOTE = "Авторский текст для самонаблюдения, не оценка здоровья и не медицинская рекомендация."


def portrait_without_identity(text: str, first: str = "", dob: str = "") -> str:
    """Оставляет портрет из разбора и снимает имя, дату и расчёт."""
    clean = (text or "").strip()
    if not clean:
        return ""
    clean = _LEAD_IDENTITY.sub("", clean, count=1)
    if first:
        clean = re.sub(rf"^{re.escape(first)}\b[\s,.:;—-]*", "", clean, count=1, flags=re.IGNORECASE)
    if dob:
        clean = clean.replace(dob, "")
    clean = _DATE.sub("", clean)
    clean = re.sub(r"[ \t]{2,}", " ", clean)
    clean = re.sub(r"\n{3,}", "\n\n", clean).strip(" \n,.;")
    if clean:
        clean = clean[0].upper() + clean[1:]
    return clean


def _rich(text: str) -> str:
    return escape(text or "").replace("\n", "<br>")


def _paragraphs(text: str) -> str:
    parts = [part.strip() for part in (text or "").split("\n\n") if part.strip()]
    return "".join(f"<p>{_rich(part)}</p>" for part in parts)


def _box(kind: str, label: str, text: str) -> str:
    if not str(text or "").strip():
        return ""
    return (
        f'<section class="box {kind}"><h3>{escape(label)}</h3>'
        f"<p>{_rich(text)}</p></section>"
    )


def _task_html(layer: dict, card: dict) -> str:
    title = escape(layer["title"])
    parts = [
        '<section class="chapter task-chapter">',
        f'<h2><span class="dot"></span>{title}</h2>',
        f'<p class="lead">{escape(layer["lead"])}</p>',
    ]
    # В главе о роде практическая часть начинается с жизненных ситуаций.
    practice_start = "situations" if "situations" in card else "practice"
    for key, label in card.get("task_topics") or card["social_topics"]:
        if key == "professions":
            parts.append(_box("rec", "Как узнать свою задачу в работе", card["profession_guide"]))
            parts.append(f'<h2 class="practice"><span class="dot"></span>{escape(label)}</h2>')
            parts.append(f'<p class="lead">{title} · {escape(card["social_topics"][0][1])}</p>')
            parts.append('<section class="profession-list">')
        else:
            if key == practice_start:
                parts.append(f'<h2 class="practice"><span class="dot"></span>{title} · Практика</h2>')
            kind = {"risks": "risk", "recommendations": "rec", "integration": "integration"}.get(key, "how")
            parts.append(f'<section class="box {kind}"><h3>{escape(label)}</h3>')
        for paragraph in card[key].split("\n\n"):
            prefix, sep, body = paragraph.partition(" — ")
            if sep and (key == "integration" or (card.get("social_topics") and key in ("professions", "practice"))):
                parts.append(f"<p><strong>{escape(prefix)}</strong> — {escape(body)}</p>")
            else:
                parts.append(f"<p>{_rich(paragraph)}</p>")
        parts.append("</section>")
    parts.append("</section>")
    return "".join(parts)


def _passport_html(passport: dict) -> str:
    blocks = ['<article class="sheet" id="passport"><h1>Паспорт</h1><div class="rule"></div>']
    for index, layer in enumerate(passport.get("layers") or [], start=1):
        card = (layer.get("cards") or [{}])[0]
        if card.get("task_topics") or card.get("social_topics"):
            blocks.append(_task_html(layer, card))
            continue
        note = f'<p class="note">{escape(PHYSICAL_NOTE)}</p>' if index == 1 else ""
        lead = f'<p class="lead">{escape(layer.get("lead") or "")}</p>' if layer.get("lead") else ""
        blocks.append(
            f'<section class="chapter">'
            f'<h2><span class="dot"></span>{escape(layer.get("title") or "")}</h2>'
            f"{lead}{note}"
            f'{_box("how", "Как проявляется", card.get("manifestation") or "")}'
            f'{_box("risk", "Риски", card.get("risks") or "")}'
            f'{_box("rec", "Рекомендации", card.get("recommendations") or "")}'
            f"</section>"
        )
    blocks.append("</article>")
    return "".join(blocks)


def _codes_html(codes: dict, current: dict | None) -> str:
    middle = codes.get("middle") or codes.get("patronymic_used") or "—"
    active_position = (current or {}).get("active_position")
    stages = []
    for stage in codes.get("stages") or []:
        rows = []
        for row in stage.get("positions") or []:
            age = row.get("age") or ""
            if row.get("age_note"):
                age = f"{age}, {row['age_note']}"
            if row.get("position") == active_position:
                age = f"{age} · Сейчас"
            marks = []
            if row.get("repeated"):
                marks.append("Повтор задачи, особая важность.")
            if row.get("matches_personal"):
                marks.append("Совпадает с главной задачей.")
            mark_html = f'<p class="mark">{escape(" ".join(marks))}</p>' if marks else ""
            rows.append(
                f'<section class="period">'
                f'<p class="age">{escape(age)}</p>'
                f'<h3><span class="dot"></span>{escape(str(row.get("digit") or ""))} · {escape(row.get("task_title") or "")}</h3>'
                f'<p class="meta">{escape(row.get("block") or "")}. {escape(row.get("origin") or "")}.</p>'
                f'<p class="task">{_rich(row.get("task_full") or row.get("task_brief") or "")}</p>'
                f"{mark_html}</section>"
            )
        stages.append(
            f'<section class="stage">'
            f'<p class="stage-k">Этап {escape(str(stage.get("stage") or ""))}</p>'
            f'<h2><span class="dot"></span>{escape(stage.get("title") or "")} · {escape(stage.get("group") or "")}</h2>'
            f'<p class="lead">{escape(stage.get("ages") or "")}</p>'
            f'<p class="meta">{escape(stage.get("block") or "")}. {escape(stage.get("curator") or "")}.</p>'
            f'{"".join(rows)}</section>'
        )
    return f'''<article class="sheet" id="codes">
      <h1>Коды</h1><div class="rule gold"></div>
      <div class="names">
        <div><span>Фамилия</span><b>{escape(codes.get("last") or "—")}</b></div>
        <div><span>Имя</span><b>{escape(codes.get("first") or "—")}</b></div>
        <div><span>Отчество</span><b>{escape(middle)}</b></div>
      </div>
      <p class="code">{escape(codes.get("code") or "")}</p>
      <p class="personal-k">Личное число</p>
      <h2 class="personal"><span class="dot"></span>{escape(str(codes.get("personal_number") or ""))} · {escape(codes.get("personal_title") or "")}</h2>
      {_box("how", "Главная задача на всю жизнь", codes.get("personal_full") or "")}
      {"".join(stages)}
    </article>'''


def _fonts_css(fonts: Path) -> str:
    return f"""
    @font-face{{font-family:Manrope;src:url({(fonts / "manrope-400.ttf").as_uri()});font-weight:400}}
    @font-face{{font-family:Manrope;src:url({(fonts / "manrope-700.ttf").as_uri()});font-weight:700}}
    @font-face{{font-family:Playfair;src:url({(fonts / "playfair-400.ttf").as_uri()});font-weight:400}}
    @font-face{{font-family:Playfair;src:url({(fonts / "playfair-700.ttf").as_uri()});font-weight:700}}
    """


def _page_css() -> str:
    return """
    @page{size:A4; margin:16mm 16mm 18mm; background:#fff;
      @top-left{content:"ПАСПОРТ ДУШИ"; color:#b7a8d4; font:700 8pt Manrope; letter-spacing:2.4pt;}
      @bottom-left{content:"Паспорт души"; color:#c3bdd4; font:400 8.5pt Manrope;}
      @bottom-right{content:"Стр. " counter(page) " из " counter(pages); color:#c3bdd4; font:400 8.5pt Manrope;}
    }
    *{box-sizing:border-box}
    html,body{margin:0; color:#2a2740; font:10.4pt/1.48 Manrope}
    h1,h2,h3,p{margin:0}
    h1{font:700 28pt/1.1 Playfair; color:#1d1a33; margin:3mm 0 3.5mm}
    .rule{height:1.1pt; background:#7b6bb0; margin:0 0 7mm}
    .rule.gold{background:#c4a265}
    .sheet{break-before:page}
    .sheet:first-child{break-before:auto}
    .portrait p{margin:0 0 3.6mm; font-size:10.6pt; line-height:1.52}
    .chapter{margin:0 0 6.5mm}
    .chapter h2,.stage h2,.personal{font:700 15.5pt/1.25 Playfair; color:#1d1a33; margin:0 0 1.6mm}
    .dot{display:inline-block; width:2.3mm; height:2.3mm; border-radius:50%; background:#6d5aa8; margin:0 2.2mm 0.4mm 0; vertical-align:middle}
    .lead{color:#6d6a80; font-size:9.4pt; margin:0 0 1.4mm}
    .note{color:#8a8698; font-size:8.2pt; margin:0 0 3mm}
    .box{border-radius:2.4mm; padding:3.1mm 3.6mm 3.3mm; margin:0 0 2.4mm; border-left:1.3mm solid #7b6bb0}
    .box h3{font:700 7.4pt/1.3 Manrope; letter-spacing:1.1pt; text-transform:uppercase; margin:0 0 1.4mm}
    .box p{font-size:9.5pt; line-height:1.46}
    .box.how{background:#f3eefc; border-color:#7b6bb0}
    .box.how h3{color:#6d5aa8}
    .box.risk{background:#fbf1e8; border-color:#d08a4c}
    .box.risk h3{color:#c07838}
    .box.rec{background:#eef6ef; border-color:#6a9a74}
    .box.rec h3{color:#4f8660}
    .task-chapter,.task-chapter .practice,.task-chapter + .chapter{break-before:page}
    .task-chapter .lead,.task-chapter h2{margin-bottom:3mm}
    .task-chapter .box{break-inside:avoid; padding:3.4mm 3.8mm; margin-bottom:3mm}
    .task-chapter .box p{font-size:10.6pt; line-height:1.55}
    .task-chapter .box p + p{margin-top:1.7mm}
    .task-chapter .box h3{font-size:8pt}
    .profession-list p{break-inside:avoid; font-size:10pt; line-height:1.44;
      padding:1.5mm 3mm; border-left:1mm solid #c8bce6}
    .profession-list p:nth-child(odd){background:#f5f2fb}
    .profession-list strong{color:#59458c}
    .box.integration{background:#f1f5fa; border-color:#497693}
    .box.integration h3{color:#345e8c}
    .names{display:flex; gap:3mm; background:#f6f4f1; border-radius:3mm; padding:3.4mm 4mm; margin:0 0 5mm}
    .names div{flex:1}
    .names span{display:block; color:#c4a265; font:700 7.2pt/1.3 Manrope; letter-spacing:1.1pt; text-transform:uppercase}
    .names b{display:block; margin-top:1mm; font:700 12pt/1.25 Manrope; color:#1d1a33}
    .code{font:400 28pt/1 Playfair; letter-spacing:3.2pt; color:#1d1a33; margin:1mm 0 3.5mm}
    .personal-k{color:#8a8698; font-size:9pt; margin:0 0 1.5mm}
    .personal{margin:0 0 3mm}
    .stage{margin:7mm 0 0}
    .stage-k{color:#c4a265; font:700 8pt/1.3 Manrope; letter-spacing:1.4pt; text-transform:uppercase; margin:0 0 1.2mm}
    .period{margin:4.2mm 0 0}
    .age{color:#c4a265; font:700 8pt/1.3 Manrope; letter-spacing:1.1pt; text-transform:uppercase; margin:0 0 1.4mm}
    .period h3{font:700 13.5pt/1.25 Playfair; color:#1d1a33; margin:0 0 1.2mm}
    .meta{color:#8a8698; font-size:8.6pt; margin:0 0 2mm}
    .task{font-size:10pt; line-height:1.48; margin:0 0 1.6mm}
    .mark{color:#6d5aa8; font-size:9pt; margin:0}
    """


def _asset_fetcher(fonts: Path):
    assets = [fonts / name for name in ("manrope-400.ttf", "manrope-700.ttf", "playfair-400.ttf", "playfair-700.ttf")]
    if any(not path.is_file() for path in assets):
        raise ValueError("Local PDF design assets are missing")
    asset_paths = {path.resolve().as_uri(): path for path in assets}
    try:
        from weasyprint.urls import URLFetcher, URLFetcherResponse
    except ImportError:
        def local_assets_only(url):
            path = asset_paths[url]
            return {"string": path.read_bytes(), "mime_type": "font/ttf"}
        return local_assets_only

    class LocalAssets(URLFetcher):
        def fetch(self, url, headers=None):
            path = asset_paths[url]
            return URLFetcherResponse(url, path.read_bytes(), {"Content-Type": "font/ttf"})

    return LocalAssets(allowed_protocols=("file",), allow_redirects=False, fail_on_errors=True)


def collect_soul_passport_parts(
    last: str,
    first: str,
    middle: str,
    day,
    month,
    year,
    father_name: str = "",
    *,
    today: date | None = None,
    expanded_tasks: bool = True,
) -> dict:
    """Готовит содержание PDF этого человека без отрисовки файла."""
    import numerology_v2
    import content_v2

    last = " ".join(str(last or "").split())
    first = " ".join(str(first or "").split())
    middle = " ".join(str(middle or "").split())
    if middle == "-":
        middle = ""
    calc = numerology_v2.calculate_passport(last, first, middle, int(day), int(month), int(year))
    passport = content_v2.build_narrative_passport(calc, expanded_tasks=expanded_tasks)
    if not passport.get("foundation_only") or len(passport.get("layers") or []) != 9:
        raise ValueError("Expected the nine canonical Russian foundation chapters")

    portrait = portrait_from_calc(calc) or {}
    dob = f"{int(day):02d}.{int(month):02d}.{int(year):04d}"
    portrait_text = portrait_without_identity(portrait.get("text") or "", first=first, dob=dob)
    if not portrait_text:
        raise ValueError("Portrait is empty")

    codes = None
    current = None
    try:
        codes = soul_codes.calculate_codes(last, first, middle, day, month, year, father_name=father_name)
        born = date(int(year), int(month), int(day))
        current = soul_codes.current_life_stage(born, codes, as_of=today)
    except soul_codes.CodesError:
        codes = None
    return {
        "portrait": portrait_text,
        "passport": passport,
        "codes": codes,
        "current": current,
        "first": first,
        "dob": dob,
    }


def build_soul_passport_pdf(
    last: str,
    first: str,
    middle: str,
    day,
    month,
    year,
    father_name: str = "",
    *,
    today: date | None = None,
    expanded_tasks: bool = True,
) -> bytes:
    """Собирает индивидуальный PDF этого человека. Раздел «Пара» сюда не входит."""
    from weasyprint import HTML

    parts = collect_soul_passport_parts(
        last, first, middle, day, month, year, father_name=father_name, today=today,
        expanded_tasks=expanded_tasks,
    )
    root = Path(__file__).resolve().parent
    fonts = (root / "design" / "fonts").resolve()
    portrait_page = (
        f'<article class="sheet portrait" id="portrait"><h1>Портрет</h1><div class="rule"></div>'
        f"{_paragraphs(parts['portrait'])}</article>"
    )
    codes_page = _codes_html(parts["codes"], parts["current"]) if parts["codes"] else ""
    html = (
        "<!doctype html><html lang='ru'><head><meta charset='utf-8'><title>Паспорт души</title><style>"
        + _fonts_css(fonts)
        + _page_css()
        + "</style></head><body>"
        + portrait_page
        + _passport_html(parts["passport"])
        + codes_page
        + "</body></html>"
    )
    return HTML(string=html, url_fetcher=_asset_fetcher(fonts)).write_pdf()


def build_soul_passport_pdf_from_person(
    person: dict, *, today: date | None = None, expanded_tasks: bool = True
) -> bytes:
    return build_soul_passport_pdf(
        person.get("last") or "",
        person.get("first") or "",
        person.get("middle") or "",
        person.get("day"),
        person.get("month"),
        person.get("year"),
        father_name=person.get("father_name") or "",
        today=today,
        expanded_tasks=expanded_tasks,
    )
