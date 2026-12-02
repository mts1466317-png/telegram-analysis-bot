#!/usr/bin/env python3
"""Валидация персон-данных: html должен содержать все поля клиента и ни одной
строки из forbidden (данные предыдущего клиента)."""


def validate(html_text, data):
    """Возвращает список (ok, сообщение)."""
    results = []
    owner = data.get('owner', {})
    for key in ('name', 'birth_date', 'report_date', 'age'):
        value = owner.get(key)
        if value is None:
            continue
        ok = value in html_text
        results.append((ok, f'{key}: {value!r}'))
    for bad in data.get('forbidden', []):
        ok = bad not in html_text
        results.append((ok, f'forbidden отсутствует: {bad!r}'))
    return results


def report(results, prefix=''):
    ok_all = True
    for ok, msg in results:
        ok_all &= ok
        print(('OK  ' if ok else 'FAIL'), prefix + msg)
    print('RESULT:', 'PASS' if ok_all else 'FAIL')
    return ok_all