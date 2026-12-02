#!/usr/bin/env python3
"""Сборка «Паспорта души» из шаблона и данных клиента.

Использование:
    python3 build.py data_egor.json [out.html] [out.pdf]
По умолчанию out = basename данных: data.json -> passport.html / passport.pdf.

Пайплайн: Jinja2-рендер template.html + данные -> HTML-валидация персон-данных
-> WeasyPrint -> PDF. Валидация падает, если в документе остались чужие данные.
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent

# Реестр уровней «Карты ресурсов» (раздел 02): уровень -> CSS чипа.
# Сферы генерируются расчётной системой; набор уровней и их цвета едины для всех клиентов.
LEVELS = {
    'очень сильная': 'color:#2E6B47;background:#E7F2EA;border:0.6pt solid #A9CDB6',
    'сильная':       'color:#4F7A3E;background:#EFF5EA;border:0.6pt solid #BBD3AC',
    'средняя':       'color:#B07E28;background:#F8F1DF;border:0.6pt solid #E2CB94',
    'развивается':   'color:#2E8090;background:#E8F3F5;border:0.6pt solid #B9D8DD',
    'зона роста':    'color:#96485E;background:#F7EDEF;border:0.6pt solid #E0C3CB',
}


def resource_table(data):
    """Таблица раздела 02 «Карта ресурсов» или None, если структура иная."""
    for s in data.get('sections', []):
        if s.get('id') != 's2':
            continue
        for b in s.get('blocks', []):
            if b.get('kind') == 'table':
                return b
    return None


# Числительные + слово «сфер*» (допускается 1–2 слова между: «пять ключевых сфер»).
SPHERE_PAT = re.compile(
    r'(\d+|одна|одну|одной|две|двух|двум|двоих|три|тр[её]х|тр[её]м|троих|четыр\w*|'
    r'пять|пяти|пятер\w*|шесть|шести|шестер\w*|семь|семи|семер\w*|восьм\w*|'
    r'девять|девяти|девят\w*)'
    r'\s+(?:\w+\s+){0,2}?(сфер\w*)', re.I)


def num_of(w):
    if w.isdigit():
        return int(w)
    for st, n in (('одн', 1), ('дв', 2), ('тр', 3), ('четыр', 4), ('пят', 5),
                  ('шест', 6), ('семь', 7), ('семи', 7), ('семер', 7),
                  ('восьм', 8), ('девят', 9)):
        if w.startswith(st):
            return n
    return None


def iter_strings(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        for v in o.values():
            yield from iter_strings(v)
    elif isinstance(o, list):
        for v in o:
            yield from iter_strings(v)


def check_spheres(data):
    """Механические проверки «Карты ресурсов» для генерируемых сфер.

    Число сфер индивидуально: формула раскрывает только значимые человеку сферы,
    часть может быть нераскрыта (решение заказчика). 4–6 строк — визуальная
    рекомендация, жёсткий предел 2–9.

    Возвращает (ok, warnings). FAIL: дубли названий сфер, число строк вне
    2–9, неизвестный уровень в ячейках с "chip"; в файлах с "levels_policy":
    "strict" — также любой уровень вне словаря. Предупреждения: число строк
    вне 4–6; упоминания «N сфер…» в текстах документа, не совпадающие с
    числом строк таблицы; legacy-уровни вне словаря (напр. data_egor.json).
    """
    warnings = []
    tbl = resource_table(data)
    if tbl is None:
        return True, warnings
    rows = tbl.get('rows', [])
    n = len(rows)
    if not (2 <= n <= 9):
        return False, [f'сфер {n} — вне жёсткого предела 2–9']
    if not (4 <= n <= 6):
        warnings.append(f'сфер {n} — вне визуальной рекомендации 4–6 (число сфер индивидуально, это не ошибка)')
    names = [r[0].get('text', '') for r in rows if isinstance(r[0], dict)]
    dup = {nm for nm in names if names.count(nm) > 1}
    if dup:
        return False, [f'дубли названий сфер: {sorted(dup)}']
    strict = data.get('levels_policy') == 'strict'
    off_vocab = []
    for i, r in enumerate(rows):
        cell = r[1] if len(r) > 1 else {}
        if not isinstance(cell, dict):
            continue
        chip = cell.get('chip')
        if chip is not None:
            if chip not in LEVELS:
                return False, [f'строка {i + 1}: уровень {chip!r} не в словаре LEVELS']
        else:
            text = cell.get('text', '').strip().lower()
            if text and text not in LEVELS:
                off_vocab.append(text)
    if off_vocab:
        msg = (f'уровни вне словаря (допустимы: {", ".join(LEVELS)}): '
               f'{sorted(set(off_vocab))}')
        if strict:
            return False, [msg]
        warnings.append('legacy: ' + msg)
    # текст документа должен называть то же число сфер, что и таблица
    seen = set()
    for t in iter_strings(data):
        for m in SPHERE_PAT.finditer(t):
            num = num_of(m.group(1).lower())
            if num is not None and num != n:
                key = (m.group(0).lower(), num)
                if key not in seen:
                    seen.add(key)
                    warnings.append(f'текст называет {num} сфер(у) («{m.group(0)}»), в таблице {n} строк')
    return True, warnings


def expand_chips(data):
    """Ячейки с "chip" получают канонический chip_style из реестра LEVELS."""
    tbl = resource_table(data)
    if tbl is None:
        return
    for r in tbl.get('rows', []):
        if len(r) > 1 and isinstance(r[1], dict) and 'chip' in r[1]:
            r[1]['chip_style'] = LEVELS[r[1]['chip']]
            if not r[1].get('text'):
                r[1]['text'] = r[1]['chip']


def check_schema(data):
    """Быстрая проверка схемы данных: понятная ошибка вместо падения Jinja."""
    def items(obj, path):
        if isinstance(obj, dict):
            if obj.get('kind') == 'callout' and not isinstance(obj.get('text'), str):
                raise SystemExit(f'Схема данных: callout без текста в {path}')
            if obj.get('kind') == 'prof' and not obj.get('rows'):
                raise SystemExit(f'Схема данных: prof без rows в {path}')
            for k, v in obj.items():
                items(v, path + '/' + str(k))
        elif isinstance(obj, list):
            for i, v in enumerate(obj):
                items(v, path + f'[{i}]')
    items(data, 'root')


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    data_path = pathlib.Path(sys.argv[1])
    out_html = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else data_path.with_suffix('.html').name
    out_pdf = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else data_path.with_suffix('.pdf').name

    from jinja2 import Environment, FileSystemLoader
    data = json.loads(data_path.read_text(encoding='utf-8'))
    check_schema(data)

    ok, warns = check_spheres(data)
    for w in warns:
        print('WARN [сферы]', w)
    if not ok:
        for w in warns:
            print('FAIL [сферы]', w)
        sys.exit('Сборка прервана: «Карта ресурсов» не совпадает с контрактом (§7, п.4).')
    expand_chips(data)

    env = Environment(loader=FileSystemLoader(str(HERE)), autoescape=True,
                      trim_blocks=True, lstrip_blocks=True)
    html = env.get_template('template.html').render(**data)

    # валидация персон-данных до рендера PDF
    from validate import validate, report
    if not report(validate(html, data), prefix='[html] '):
        sys.exit('Сборка прервана: персон-данные не совпали с user-данными.')

    out_html_path = HERE / out_html
    out_html_path.write_text(html, encoding='utf-8')

    from weasyprint import HTML
    HTML(string=html, base_url=str(HERE)).write_pdf(str(HERE / out_pdf))
    print(f'OK   собрано: {out_html_path.name} -> {out_pdf}')


if __name__ == '__main__':
    main()