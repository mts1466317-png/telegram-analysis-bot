# -*- coding: utf-8 -*-
"""
Премиум-генератор PDF «Совместимость пары» (`pdf_compatibility_v2.py`) на ReportLab.
Принимает словарь из `compatibility_v2.build_compatibility_report(p1_calc, p2_calc)`.
Идеален как отдельный платный upsell после проверки совместимости в TG Mini App.
"""

import io
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, KeepTogether
)
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER

BG_DARK = colors.HexColor("#14161F")
ACCENT_GOLD = colors.HexColor("#B8894A")
TEXT_DARK = colors.HexColor("#1E2028")
TEXT_MUTED = colors.HexColor("#5B6070")
CARD_BG = colors.HexColor("#F7F5F0")
BORDER_LIGHT = colors.HexColor("#E2DDD3")

_FONTS_READY = False


def _register_fonts(fonts_dir: str = "fonts"):
    global _FONTS_READY
    if _FONTS_READY:
        return
    pf_reg = os.path.join(fonts_dir, "PlayfairDisplay-Regular.ttf")
    pf_bold = os.path.join(fonts_dir, "PlayfairDisplay-Bold.ttf")
    dj_reg = next((path for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        os.path.join(fonts_dir, "DejaVuSans.ttf"),
    ) if os.path.exists(path)), "")
    dj_bold = next((path for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        os.path.join(fonts_dir, "DejaVuSans-Bold.ttf"),
    ) if os.path.exists(path)), "")
    heading = pf_reg if os.path.exists(pf_reg) else dj_reg
    heading_bold = pf_bold if os.path.exists(pf_bold) else (dj_bold or heading)
    body = dj_reg or heading
    body_bold = dj_bold or heading_bold or body
    if not heading or not body:
        raise FileNotFoundError("Не найден ни PlayfairDisplay, ни DejaVuSans")
    pdfmetrics.registerFont(TTFont("Heading", heading))
    pdfmetrics.registerFont(TTFont("Heading-Bold", heading_bold))
    pdfmetrics.registerFont(TTFont("Body", body))
    pdfmetrics.registerFont(TTFont("Body-Bold", body_bold))
    _FONTS_READY = True


def _styles():
    return {
        "title": ParagraphStyle("Title", fontName="Heading-Bold", fontSize=23, leading=28, textColor=TEXT_DARK, alignment=TA_CENTER, spaceAfter=6),
        "subtitle": ParagraphStyle("Subtitle", fontName="Body", fontSize=9.6, leading=14, textColor=TEXT_MUTED, alignment=TA_CENTER, spaceAfter=14),
        "h1": ParagraphStyle("H1", fontName="Heading-Bold", fontSize=14, leading=18, textColor=ACCENT_GOLD, spaceBefore=10, spaceAfter=6),
        "h2": ParagraphStyle("H2", fontName="Body-Bold", fontSize=10.2, leading=14, textColor=TEXT_DARK),
        "body": ParagraphStyle("Body", fontName="Body", fontSize=9.0, leading=13.4, textColor=TEXT_DARK, spaceAfter=4),
        "td": ParagraphStyle("TD", fontName="Body", fontSize=8.6, leading=12.4, textColor=TEXT_DARK),
        "td_bold": ParagraphStyle("TDB", fontName="Body-Bold", fontSize=8.6, leading=12.4, textColor=TEXT_DARK),
    }


def _axis_card(axis: dict, st: dict, english: bool = False):
    rows = [
        [Paragraph(f"<b>{axis['title']}</b>", st["h2"])],
        [Paragraph(f"<b>{'How it shows up:' if english else 'Как проявляется в паре:'}</b> {axis['manifestation']}", st["body"])],
        [Paragraph(f"<b>{'Tension:' if english else 'Точки напряжения:'}</b> {axis['risks']}", st["body"])],
        [Paragraph(f"<b>{'What helps:' if english else 'Рекомендации для гармонии:'}</b> {axis['recommendations']}", st["body"])],
    ]
    t = Table(rows, colWidths=[170 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), CARD_BG),
        ("BOX", (0, 0), (-1, -1), 0.6, BORDER_LIGHT),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
        ("LINEBELOW", (0, 0), (0, 0), 0.5, BORDER_LIGHT),
    ]))
    return KeepTogether([t, Spacer(1, 8)])


def _draw_footer(canvas, doc):
    from app_locale import is_en
    canvas.saveState()
    canvas.setFont("Body", 7.8)
    canvas.setFillColor(TEXT_MUTED)
    if is_en():
        canvas.drawString(20 * mm, 10 * mm, "Soul Passport · Pair compatibility")
        canvas.drawRightString(A4[0] - 20 * mm, 10 * mm, f"Page {doc.page}")
    else:
        canvas.drawString(20 * mm, 10 * mm, "Паспорт души • Совместимость пары")
        canvas.drawRightString(A4[0] - 20 * mm, 10 * mm, f"Стр. {doc.page}")
    canvas.restoreState()


def build_compatibility_pdf_bytes(report: dict, fonts_dir: str = "fonts") -> bytes:
    """Генерирует PDF совместимости пары в память (bytes) для отправки в Telegram."""
    _register_fonts(fonts_dir)
    st = _styles()
    p1 = report["pair"]["person_1"]
    p2 = report["pair"]["person_2"]

    from app_locale import is_en
    english = is_en()
    titles = {
        "path": "Path",
        "emotional": "Emotional resonance",
        "daily": "Home and support",
    }
    story = [
        Paragraph("PAIR COMPATIBILITY" if english else "СОВМЕСТИМОСТЬ ПАРЫ", st["title"]),
        Paragraph(
            "A personal reading of the union across three lines · Soul Passport"
            if english else
            "Персональный разбор союза по трём ключевым осям • Паспорт души",
            st["subtitle"],
        ),
        HRFlowable(width="100%", thickness=1, color=ACCENT_GOLD, spaceAfter=10),
    ]

    pair_tbl = Table([
        [Paragraph(f"<b>{'Person 1:' if english else 'Партнёр 1:'}</b>", st["td_bold"]), Paragraph(f"{p1['full_fio']} ({p1['dob']})", st["td"])],
        [Paragraph(f"<b>{'Person 2:' if english else 'Партнёр 2:'}</b>", st["td_bold"]), Paragraph(f"{p2['full_fio']} ({p2['dob']})", st["td"])],
    ], colWidths=[30 * mm, 140 * mm])
    pair_tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), CARD_BG),
        ("BOX", (0, 0), (-1, -1), 0.8, ACCENT_GOLD),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
    ]))
    story.append(pair_tbl)
    story.append(Spacer(1, 10))

    story.append(Paragraph(
        "This reading shows how the two of you move together, how you feel each other, and how daily life and support take shape."
        if english else
        "Этот разбор раскрывает живую динамику вашего союза: куда вы идёте вместе, как чувствуете "
        "друг друга на уровне эмоций и как складывается ваша повседневная жизнь, быт и материальная опора.",
        st["body"],
    ))
    story.append(Spacer(1, 6))

    for axis in report.get("axes", []):
        if english and axis.get("id") in titles:
            axis = {**axis, "title": titles[axis["id"]]}
        story.append(_axis_card(axis, st, english))

    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=20 * mm, rightMargin=20 * mm, topMargin=16 * mm, bottomMargin=18 * mm,
        title=(f"Pair compatibility — {p1['full_fio']} and {p2['full_fio']}" if english else f"Совместимость — {p1['full_fio']} и {p2['full_fio']}"),
    )
    doc.build(story, onFirstPage=_draw_footer, onLaterPages=_draw_footer)
    return buf.getvalue()


def build_compatibility_pdf_file(report: dict, output_path: str, fonts_dir: str = "fonts") -> str:
    pdf_bytes = build_compatibility_pdf_bytes(report, fonts_dir=fonts_dir)
    with open(output_path, "wb") as f:
        f.write(pdf_bytes)
    return output_path
