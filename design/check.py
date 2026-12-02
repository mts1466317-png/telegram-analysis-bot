#!/usr/bin/env python3
"""Валидатор персон-данных для собранного документа.

Использование:  python3 check.py [passport.html] [data_клиента.json]
Проверяет: документ содержит ВСЕ поля клиента из data-файла и НЕ содержит
ни одной строки из forbidden (данные предыдущего клиента).
Код возврата 0 = PASS, 1 = FAIL.
"""
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))
from validate import validate, report

html_path = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / 'passport.html'
data_path = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
if data_path is None:
    sys.exit(__doc__)

html = html_path.read_text(encoding='utf-8')
data = json.loads(data_path.read_text(encoding='utf-8'))
ok = report(validate(html, data))
sys.exit(0 if ok else 1)