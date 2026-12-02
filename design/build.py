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
import sys

HERE = pathlib.Path(__file__).parent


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