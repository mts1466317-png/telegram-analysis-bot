# -*- coding: utf-8 -*-
"""Эталон 16.07.2000 и краевые даты. Паспортные слоты сюда не входят."""

from portrait_calc import (
    calculate_matrix,
    calculate_pythagoras,
    parse_birth_date,
    reduce_matrix,
)

square = calculate_pythagoras("2000-07-16", "Егор")
assert square["workingNumbers"] == {"n1": 16, "n2": 7, "n3": 14, "n4": 5}
assert square["allDigits"] == [1, 6, 0, 7, 2, 0, 0, 0, 1, 6, 7, 1, 4, 5]
assert square["counts"] == {
    "1": 3, "2": 1, "3": 0, "4": 1, "5": 1, "6": 2, "7": 2, "8": 0, "9": 0,
}
assert square["cells"] == {
    "1": "111", "2": "2", "3": "", "4": "4", "5": "5",
    "6": "66", "7": "77", "8": "", "9": "",
}
same = calculate_pythagoras("16.07.2000")
assert same["workingNumbers"] == square["workingNumbers"]
assert same["input"]["name"] == ""

# 09: первая цифра дня 0, вычитается 0. 25: первая цифра 2.
ninth = calculate_pythagoras("09.01.2009")
assert ninth["workingNumbers"]["n1"] == 21
assert ninth["workingNumbers"]["n3"] == 21
assert ninth["counts"]["1"] == 3 and ninth["counts"]["9"] == 2
twenty_fifth = calculate_pythagoras("25.12.1999")
assert twenty_fifth["workingNumbers"]["n3"] == twenty_fifth["workingNumbers"]["n1"] - 4

# n3 хранится отрицательным. В квадрат идут цифры модуля, минус цифрой не становится.
negative = calculate_pythagoras("30.01.1000")
assert negative["workingNumbers"] == {"n1": 5, "n2": 5, "n3": -1, "n4": 1}
assert negative["counts"]["1"] == 4 and negative["counts"]["5"] == 2
assert negative["cells"]["3"] == "3"

chart = calculate_matrix("16.07.2000", "Егор")
assert chart["base"] == {"A": 16, "B": 7, "C": 2, "D": 7, "E": 5}
assert chart["personalSquare"] == {
    "J": 21, "K": 12, "L": 7, "M": 12, "O": 10,
    "P": 19, "Q": 9, "N": 19, "S": 8, "T": 17,
}
assert chart["ancestralSquare"] == {
    "F": 5, "G": 9, "H": 9, "I": 5, "L2": 10, "L1": 15,
    "F2": 15, "G2": 19, "H2": 19, "I2": 15,
    "F1": 20, "G1": 10, "H1": 10, "I1": 20,
}
assert chart["derived"]["purposePersonal"] == 5
assert chart["derived"]["purposeSocial"] == 10
assert chart["derived"]["purposeSpiritual"] == 15
assert chart["derived"]["karmicTail"] == [12, 19, 7]
assert chart["derived"]["moneyLine"] == [2, 9, 7]
assert chart["derived"]["moneyLine2"] == [7, 8, 19]
assert chart["derived"]["relationshipLine"] == [12, 4, 19]
assert chart["health"]["sahasrara"] == {"physical": 16, "energy": 7, "emotions": 5}
assert chart["health"]["ajna"]["emotions"] == 11
assert chart["health"]["manipura"] == {"physical": 5, "energy": 5, "emotions": 10}
assert chart["health"]["muladhara"] == {"physical": 2, "energy": 7, "emotions": 9}
assert reduce_matrix(22) == 22 and reduce_matrix(25) == 7 and reduce_matrix(37) == 10
assert calculate_matrix("22.07.2000")["base"]["A"] == 22

try:
    parse_birth_date("32.01.2000")
    raise AssertionError("несуществующая дата должна отклоняться")
except ValueError:
    pass

from portrait_narrative import build_portrait

egor = build_portrait("Малеев Егор Олегович", "16.07.2000")
olga = build_portrait("Ковалева Ольга Евгеньевна", "05.07.1976")
banned = (
    "аркан", "энерг", "карма", "чакр", "хвост", "матриц", "судьб",
    "эзотер", "нумеролог", "вибрац", "суждено", "обреч",
)
for label, portrait in (("egor", egor), ("olga", olga)):
    text = portrait["text"].lower()
    assert portrait["title"] == "Портрет"
    assert 1400 <= len(portrait["text"]) <= 3200, (label, len(portrait["text"]))
    assert not any(word in text for word in banned), label
    assert "111" not in portrait["text"]
plain = build_portrait("Егор", "2000-07-16")
assert "Егор (16.07.2000)" in plain["text"]
assert egor["text"] != olga["text"]
assert "Ольга (05.07.1976)" in olga["text"]
woman = build_portrait("Иванова Анна Сергеевна", "01.01.1990")
assert "она привыкла" in woman["text"]
assert build_portrait("Малеев Егор Олегович", "16.07.2000")["text"] == egor["text"]

print("PORTRAIT TESTS OK")
