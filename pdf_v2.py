# -*- coding: utf-8 -*-
"""
Премиум-генератор PDF «Паспорт души 2.0» (`pdf_v2.py`) на ReportLab.
Принимает готовый повествовательный словарь из `content_v2.build_narrative_passport()`.
Особенности:
- Чистое повествование о себе без формул, цифр расчёта и названий планет.
- 100% перенос текста во всех таблицах (Paragraph в каждой ячейке — ничего не обрезается).
- KeepTogether для карточек, чтобы заголовки не отрывались от текста.
- Поддержка сохранения в файл (`build_pdf_file`) и в память (`build_pdf_bytes`) для отправки в Telegram.
"""

import io
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, PageBreak, KeepTogether
)
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER

BG_DARK = colors.HexColor("#14161F")
ACCENT_GOLD = colors.HexColor("#B8894A")
ACCENT_TEAL = colors.HexColor("#2E7D87")
TEXT_DARK = colors.HexColor("#1E2028")
TEXT_MUTED = colors.HexColor("#5B6070")
CARD_BG = colors.HexColor("#F7F5F0")
BORDER_LIGHT = colors.HexColor("#E2DDD3")

_FONTS_REGISTERED = False


def _register_fonts(fonts_dir: str = "fonts"):
    global _FONTS_REGISTERED
    if _FONTS_REGISTERED:
        return

    # Заголовочный шрифт (PlayfairDisplay из репозитория или DejaVuSans как фолбэк)
    playfair_reg = os.path.join(fonts_dir, "PlayfairDisplay-Regular.ttf")
    playfair_bold = os.path.join(fonts_dir, "PlayfairDisplay-Bold.ttf")
    dejavu_candidates = (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        os.path.join(fonts_dir, "DejaVuSans.ttf"),
    )
    dejavu_bold_candidates = (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        os.path.join(fonts_dir, "DejaVuSans-Bold.ttf"),
    )
    dejavu_reg = next((path for path in dejavu_candidates if os.path.exists(path)), "")
    dejavu_bold = next((path for path in dejavu_bold_candidates if os.path.exists(path)), "")
    heading = playfair_reg if os.path.exists(playfair_reg) else dejavu_reg
    heading_bold = playfair_bold if os.path.exists(playfair_bold) else (dejavu_bold or heading)
    body = dejavu_reg or heading
    body_bold = dejavu_bold or heading_bold or body
    if not heading or not body:
        raise FileNotFoundError("Не найден ни PlayfairDisplay, ни DejaVuSans")

    pdfmetrics.registerFont(TTFont("Heading", heading))
    pdfmetrics.registerFont(TTFont("Heading-Bold", heading_bold))
    pdfmetrics.registerFont(TTFont("Body", body))
    pdfmetrics.registerFont(TTFont("Body-Bold", body_bold))
    _FONTS_REGISTERED = True


def _styles():
    return {
        "title": ParagraphStyle("Title", fontName="Heading-Bold", fontSize=24, leading=30, textColor=TEXT_DARK, alignment=TA_CENTER, spaceAfter=6),
        "subtitle": ParagraphStyle("Subtitle", fontName="Body", fontSize=9.6, leading=14, textColor=TEXT_MUTED, alignment=TA_CENTER, spaceAfter=14),
        "h1": ParagraphStyle("H1", fontName="Heading-Bold", fontSize=14.5, leading=19, textColor=ACCENT_GOLD, spaceBefore=10, spaceAfter=6),
        "h1_teal": ParagraphStyle("H1Teal", fontName="Heading-Bold", fontSize=14.5, leading=19, textColor=ACCENT_TEAL, spaceBefore=10, spaceAfter=6),
        "fine": ParagraphStyle("Fine", fontName="Body", fontSize=7.4, leading=10, textColor=TEXT_MUTED, spaceBefore=6, spaceAfter=4),
        "h2": ParagraphStyle("H2", fontName="Body-Bold", fontSize=10, leading=13.5, textColor=TEXT_DARK),
        "body": ParagraphStyle("Body", fontName="Body", fontSize=8.9, leading=13.2, textColor=TEXT_DARK, spaceAfter=4),
        "small": ParagraphStyle("Small", fontName="Body", fontSize=8.3, leading=12.2, textColor=TEXT_MUTED, spaceAfter=5),
        "th": ParagraphStyle("TH", fontName="Body-Bold", fontSize=8.2, leading=11.5, textColor=colors.white),
        "td": ParagraphStyle("TD", fontName="Body", fontSize=8.2, leading=11.8, textColor=TEXT_DARK),
        "td_bold": ParagraphStyle("TDB", fontName="Body-Bold", fontSize=8.2, leading=11.8, textColor=TEXT_DARK),
        "td_gold": ParagraphStyle("TDG", fontName="Body-Bold", fontSize=8.2, leading=11.8, textColor=ACCENT_GOLD),
    }


def _narrative_card(card: dict, st: dict):
    rows = [[Paragraph(f"<b>{card.get('title', '')}</b>", st["h2"])]]
    if card.get("manifestation"):
        rows.append([Paragraph(f"<b>Как проявляется:</b> {card['manifestation']}", st["body"])])
    if card.get("professions"):
        rows.append([Paragraph(f"<b>Подходящие сферы и профессии:</b> {card['professions']}", st["body"])])
    if card.get("risks"):
        rows.append([Paragraph(f"<b>Риски:</b> {card['risks']}", st["body"])])
    if card.get("recommendations"):
        rows.append([Paragraph(f"<b>Рекомендации:</b> {card['recommendations']}", st["body"])])

    t = Table(rows, colWidths=[170 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), CARD_BG),
        ("BOX", (0, 0), (-1, -1), 0.6, BORDER_LIGHT),
        ("TOPPADDING", (0, 0), (-1, -1), 5.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
        ("LINEBELOW", (0, 0), (0, 0), 0.5, BORDER_LIGHT),
    ]))
    return KeepTogether([t, Spacer(1, 6.5)])


def _wrapped_table(headers: list, rows_data: list, col_widths: list, st: dict):
    table_rows = [[Paragraph(h, st["th"]) for h in headers]]
    for row in rows_data:
        table_rows.append([
            Paragraph(str(row[0]), st["td_bold"]),
            Paragraph(str(row[1]), st["td_gold"]),
            Paragraph(str(row[2]), st["td"]),
        ])
    t = Table(table_rows, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), BG_DARK),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, CARD_BG]),
        ("GRID", (0, 0), (-1, -1), 0.4, BORDER_LIGHT),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    return t


def _draw_footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Body", 7.8)
    canvas.setFillColor(TEXT_MUTED)
    canvas.drawString(20 * mm, 10 * mm, "Паспорт души • Персональный разбор")
    canvas.drawRightString(A4[0] - 20 * mm, 10 * mm, f"Стр. {doc.page}")
    canvas.restoreState()


def _build_story(passport: dict, st: dict) -> list:
    meta = passport["meta"]
    story = [
        Paragraph("ПАСПОРТ ДУШИ", st["title"]),
        Paragraph("Персональная карта личности, ресурсов, смыслов и жизненных ритмов", st["subtitle"]),
        HRFlowable(width="100%", thickness=1, color=ACCENT_GOLD, spaceAfter=10),
    ]

    profile_tbl = Table([
        [Paragraph("<b>Владелец:</b>", st["td_bold"]), Paragraph(meta["full_fio"], st["td"]),
         Paragraph("<b>Дата рождения:</b>", st["td_bold"]), Paragraph(meta["dob"], st["td"])],
        [Paragraph("<b>Дата составления:</b>", st["td_bold"]), Paragraph(meta["today"], st["td"]),
         Paragraph("<b>Возраст:</b>", st["td_bold"]), Paragraph(f"{meta['age']} лет", st["td"])],
    ], colWidths=[34 * mm, 58 * mm, 32 * mm, 46 * mm])
    profile_tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), CARD_BG),
        ("BOX", (0, 0), (-1, -1), 0.8, ACCENT_GOLD),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
    ]))
    story.append(profile_tbl)
    story.append(Spacer(1, 10))
    story.append(Paragraph(
        "Этот документ — целостный портрет твоей природы. В нём собраны восемь уровней самопознания "
        "и десять энергий: от базового ядра характера и врождённого баланса ресурсов до тонких тел, скрытых желаний, "
        "точек роста, реализации в мире, личной навигации во времени и телесных сигналов.",
        st["body"],
    ))

    for layer in passport.get("layers", []):
        lid = layer["id"]
        if lid in ("layer_3", "layer_4", "layer_5", "layer_7", "layer_8"):
            story.append(PageBreak())

        story.append(Paragraph(layer["title"], st["h1_teal"] if lid == "layer_8" else st["h1"]))

        if "cards" in layer:
            for card in layer["cards"]:
                story.append(_narrative_card(card, st))

        if "lines" in layer:
            rows = [(l["title"], l["level"], l["description"]) for l in layer["lines"]]
            story.append(_wrapped_table(
                ["Вектор ресурса", "Уровень", "Как это проявляется в твоей жизни"],
                rows,
                [40 * mm, 30 * mm, 100 * mm],
                st,
            ))
            story.append(Spacer(1, 8))

        if "timeline" in layer:
            t_rows = [(t["horizon"], t["period"], t["focus"]) for t in layer["timeline"]]
            story.append(_wrapped_table(
                ["Горизонт", "Период", "Ключевой фокус и рекомендации"],
                t_rows,
                [34 * mm, 30 * mm, 106 * mm],
                st,
            ))
            story.append(Spacer(1, 10))

        if "epochs" in layer:
            story.append(Paragraph("Четыре большие эпохи твоей жизни", st["h2"]))
            story.append(Spacer(1, 4))
            e_rows = [(e["title"], e["period"], e["focus"]) for e in layer["epochs"]]
            story.append(_wrapped_table(
                ["Эпоха", "Возраст", "Главная возможность периода"],
                e_rows,
                [34 * mm, 30 * mm, 106 * mm],
                st,
            ))
            story.append(Spacer(1, 10))

        if lid == "layer_8" and layer.get("disclaimer"):
            story.append(Paragraph(layer["disclaimer"], st["fine"]))

    energies = passport.get("energies") or {}
    if energies.get("cards"):
        story.append(PageBreak())
        story.append(Paragraph(energies.get("title") or "10 энергий", st["h1"]))
        for card in energies["cards"]:
            title = card.get("title") or ""
            subtitle = card.get("subtitle") or ""
            story.append(_narrative_card({
                "title": f"{title} — {subtitle}" if subtitle else title,
                "manifestation": card.get("manifestation") or "",
                "risks": card.get("skew") or "",
                "recommendations": card.get("practice") or "",
            }, st))

    if passport.get("synthesis"):
        story.append(Paragraph("Итоговый синтез — твоя формула целостности", st["h1"]))
        story.append(_narrative_card(passport["synthesis"], st))

    return story


def build_pdf_bytes(passport: dict, fonts_dir: str = "fonts") -> bytes:
    """Генерирует PDF в память (bytes) — удобно для отправки через Telegram-бот."""
    try:
        from passport_book import render_passport_pdf
        return render_passport_pdf(passport)
    except Exception as exc:
        import traceback
        print(f"⚠️ печатный шаблон недоступен, остаётся прежний PDF: {exc}")
        traceback.print_exc()
    _register_fonts(fonts_dir)
    buf = io.BytesIO()
    owner = str((passport.get("meta") or {}).get("full_fio") or "").strip()
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=20 * mm, rightMargin=20 * mm, topMargin=16 * mm, bottomMargin=18 * mm,
        title=f"Паспорт души — {owner}" if owner else "Паспорт души",
    )
    doc.build(_build_story(passport, _styles()), onFirstPage=_draw_footer, onLaterPages=_draw_footer)
    return buf.getvalue()


def build_pdf_file(passport: dict, output_path: str, fonts_dir: str = "fonts") -> str:
    """Сохраняет PDF на диск и возвращает путь."""
    pdf_bytes = build_pdf_bytes(passport, fonts_dir=fonts_dir)
    with open(output_path, "wb") as f:
        f.write(pdf_bytes)
    return output_path
