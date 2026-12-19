# -*- coding: utf-8 -*-
"""Проверка духовной близости на примере документа и на контрольной паре."""

import soul_closeness
import soul_codes


def test_document_codes():
    result = soul_closeness.compare_digits("912 831 415", "651 471 681")
    assert result["left_code"] == "912 831 415"
    assert result["right_code"] == "651 471 681"
    assert result["left_digits"][5] == 1
    assert result["right_digits"][5] == 1
    assert result["left_digits"].count(1) == 3
    assert result["right_digits"].count(1) == 3
    assert result["same_period"][0]["position"] == 6
    assert result["same_period"][0]["age"] == "41–48 лет"
    assert result["same_period"][0]["digit"] == 1
    assert result["same_period"][0]["left_repeats"] == 3
    assert result["same_period"][0]["right_repeats"] == 3
    assert result["left_personal"] == 7
    assert result["right_personal"] == 3
    assert result["personal"]["degree"] == "средняя"
    assert result["score_level"] == "средняя"
    assert 34 <= result["score"] <= 66
    assert "не является гарантией" in result["disclaimer"] or "не может являться" in result["disclaimer"]
    assert "не повод разводиться" in result["disclaimer"]
    assert "пища к размышлению" in result["disclaimer"]
    assert "гармонию, радость, понимание" in result["definition"]
    assert "безусловно любят" in result["definition"]
    assert "гармонию, радость, понимание" in result["word_result"]
    assert "безусловную любовь" in result["word_result"]
    assert "среднюю степень" in result["word_result"]
    assert "позиция 6" in result["word_result"]
    assert "повторов 3 и 3" in result["word_result"]
    assert len(result["signs"]) == 10
    assert result["signs"][0]["title"] == "Рядом с партнером вы остаетесь самим собой."
    assert "гибкость и духовная близость" in result["signs"][-1]["title"]
    assert "не текст документа" not in result["conclusion"]
    assert "Предложенный" not in result["conclusion"]
    assert "из 100" in result["conclusion"]
    assert "proposal_note" not in result
    assert "proposed_scores" not in result


def test_control_pair():
    left = soul_codes.calculate_codes("Малеев", "Егор", "Олегович", 16, 7, 2000)
    right = soul_codes.calculate_codes("Петрова", "Елена", "Андреевна", 16, 7, 2000)
    assert left["code"] == "378 277 556"
    assert left["personal_number"] == 5
    assert right["code"] == "795 277 973"
    assert right["personal_number"] == 2
    result = soul_closeness.compare_people(
        {"last": "Малеев", "first": "Егор", "middle": "Олегович", "date": "16.07.2000"},
        {"last": "Петрова", "first": "Елена", "middle": "Андреевна", "date": "16.07.2000"},
    )
    assert result["left_person"]["code"] == "378 277 556"
    assert result["right_person"]["code"] == "795 277 973"
    assert result["personal"]["degree"] == "средняя"
    assert result["personal"]["distance"] == 3
    assert result["full_match_count"] == 3
    assert [row["position"] for row in result["same_period"]] == [4, 5, 6]
    assert [row["digit"] for row in result["same_period"]] == [2, 7, 7]
    assert result["score_level"] == "средняя"
    assert 34 <= result["score"] <= 66
    assert "Личные числа 5 и 2" in result["word_result"]
    assert "позиция 4" in result["word_result"]
    assert "не повод разводиться" in result["disclaimer"]
    assert result["signs"][4]["title"] == "Вы улыбаетесь рядом со своим партнером."
    assert f"{result['score']} из 100" in result["conclusion"]
    assert result["score_level"] in result["conclusion"]


def test_personal_degrees_and_score():
    assert soul_closeness.compare_personal(5, 5)["degree"] == "максимальная"
    assert soul_closeness.compare_personal(1, 9)["degree"] == "минимальная"
    assert soul_closeness.compare_personal(9, 1)["degree"] == "минимальная"
    close = soul_closeness.compare_personal(6, 5)
    far = soul_closeness.compare_personal(2, 8)
    assert close["degree"] == "средняя"
    assert far["degree"] == "средняя"
    assert soul_closeness.compare_personal(6, 1)["degree"] == "средняя"

    same = soul_closeness.compare_digits("378 277 556", "378 277 556")
    assert same["personal"]["degree"] == "максимальная"
    assert same["score_level"] == "максимальная"
    assert 67 <= same["score"] <= 100
    assert "максимальную духовную близость" in same["word_result"]

    far_codes = soul_closeness.compare_digits("111 111 112", "999 999 999")
    assert far_codes["left_personal"] == 1
    assert far_codes["right_personal"] == 9
    assert far_codes["personal"]["degree"] == "минимальная"
    assert far_codes["score_level"] == "минимальная"
    assert 0 <= far_codes["score"] <= 33
    assert "минимальную духовную близость" in far_codes["word_result"]

    close_score = soul_closeness.closeness_score(close, [])
    far_score = soul_closeness.closeness_score(far, [])
    assert close_score["level"] == "средняя"
    assert far_score["level"] == "средняя"
    assert close_score["value"] > far_score["value"]

    few = soul_closeness.compare_digits("912 831 415", "651 471 681")
    more = soul_closeness.compare_digits("378 277 556", "795 277 973")
    assert more["full_match_count"] > few["full_match_count"]
    assert more["score"] > few["score"]

    no_match = soul_closeness.compare_digits("123 456 789", "987 654 312")
    # Оба кода сводятся к личному числу 9. Позиция 5 совпадает, остальные периоды нет.
    assert no_match["personal"]["degree"] == "максимальная"
    matched = soul_closeness.compare_digits("123 456 789", "123 456 789")
    assert matched["full_match_count"] > no_match["full_match_count"]
    assert matched["score"] > no_match["score"]
    assert no_match["score"] >= 67


if __name__ == "__main__":
    test_document_codes()
    test_control_pair()
    test_personal_degrees_and_score()
    print("SOUL CLOSENESS TESTS OK")
