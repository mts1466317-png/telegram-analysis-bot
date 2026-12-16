# -*- coding: utf-8 -*-
"""Контрольный пример личного кода и соседние правила расчёта."""

from soul_codes import CodesError, calculate_codes, calculate_from_payload, reduce_digit


def test_control_example():
    result = calculate_codes("Малеев", "Егор", "Олегович", 16, 7, 2000)
    assert result["code"] == "378 277 556", result["code"]
    assert result["code"] != "378 277 566"
    assert result["groups"] == ["378", "277", "556"]
    assert result["digits"] == [3, 7, 8, 2, 7, 7, 5, 5, 6]
    assert result["personal_number"] == 5
    assert result["personal_title"] == "Познание мира, открытие, обновление"
    assert result["steps"]["patronymic_sum"] == 39
    assert result["steps"]["last_sum"] == 25
    assert result["steps"]["first_sum"] == 26
    assert result["steps"]["pair_month"] == 14
    assert result["steps"]["pair_day"] == 24
    assert result["digits"][7] == 5
    assert [stage["title"] for stage in result["stages"]] == ["Становление", "Созидание", "Жатва"]
    assert [stage["ages"] for stage in result["stages"]] == ["0–24 года", "25–48 лет", "49–72 года"]
    assert result["positions"][0]["age"] == "0–8 лет"
    assert result["positions"][0]["task_title"] == "Смелость, справедливость, защита"
    assert result["positions"][0]["block"] == "Духовные задачи"
    assert result["positions"][3]["block"] == "Кармические задачи"
    assert result["positions"][6]["block"] == "Родовые задачи"
    assert result["positions"][1]["repeated"] is True
    assert result["positions"][6]["matches_personal"] is True
    assert all(1 <= digit <= 9 for digit in result["digits"])
    assert result["code"] != "772778397"
    assert result["positions"][0]["digit"] == 3
    assert result["positions"][0]["task_full"].startswith("Что такое смелость?")
    assert result["personal_full"].startswith("Для познания мира не обязательно путешествовать!")
    from soul_codes import TASK_FULL, TASK_BRIEFS
    assert "христосознани" not in TASK_FULL[2].lower()
    assert "попрание" not in TASK_FULL[2] + TASK_BRIEFS[2]
    assert "перестаёт доверять или отступает от своих принципов" in TASK_FULL[2]
    assert len(result["personal_full"]) > len(result["personal_brief"])
    assert all(row["task_full"] and row["task_full"] != row["task_brief"] for row in result["positions"])
    assert all(row["task_full"] == __import__("soul_codes").TASK_FULL[row["digit"]] for row in result["positions"])


def test_payload_date_text():
    result = calculate_from_payload({
        "last": "Малеев",
        "first": "Егор",
        "middle": "Олегович",
        "date": "16.07.2000",
    })
    assert result["code"] == "378 277 556"
    assert result["personal_number"] == 5


def test_father_name_when_patronymic_missing():
    result = calculate_codes("Малеев", "Егор", "", 16, 7, 2000, father_name="Олег")
    assert result["used_father_name"] is True
    assert result["patronymic_used"] == "Олег"
    assert result["digits"][0] == reduce_digit(__import__("foundation").word_sum("Олег"))
    try:
        calculate_codes("Малеев", "Егор", "", 16, 7, 2000)
    except CodesError as err:
        assert str(err) == "father"
    else:
        raise AssertionError("пустое отчество без имени отца должно остановить расчёт")


def test_yo_counts_as_seven():
    import foundation
    assert foundation.word_sum("Пётр") == foundation.word_sum("Петр") + 1
    assert foundation.RU_MAP["Ё"] == 7


def test_master_numbers_are_not_kept():
    assert reduce_digit(11) == 2
    assert reduce_digit(22) == 4
    assert reduce_digit(33) == 6


def test_multiple_of_nine_uses_general_reduction():
    # Отдельного правила нет: 9 остаётся 9, 18 сводится к 9, 27 сводится к 9.
    assert reduce_digit(9) == 9
    assert reduce_digit(18) == 9
    assert reduce_digit(27) == 9
    assert reduce_digit(36) == 9


def test_previous_name_is_calculated_separately():
    result = calculate_from_payload({
        "last": "Малеев",
        "first": "Егор",
        "middle": "Олегович",
        "date": "16.07.2000",
        "previous": {"last": "Малеев", "first": "Егор", "middle": "Олегович"},
    })
    assert result["previous"]["code"] == "378 277 556"
    assert result["code"] == "378 277 556"


if __name__ == "__main__":
    test_control_example()
    test_payload_date_text()
    test_father_name_when_patronymic_missing()
    test_yo_counts_as_seven()
    test_master_numbers_are_not_kept()
    test_multiple_of_nine_uses_general_reduction()
    test_previous_name_is_calculated_separately()
    print("SOUL CODES TESTS OK")
