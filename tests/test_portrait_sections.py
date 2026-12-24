"""The new reader must not change the canonical portrait or shift missing topics."""
import hashlib
from unittest.mock import patch

from portrait_narrative import build_portrait


EXPECTED = (
    ("Иванов Алексей Сергеевич", "1991-04-15", "ba626f3f54753cbe298708d1acc396eabbdd0dec0c6c0a39b1fbaff9308926b5"),
    ("Иванова Анна Сергеевна", "1990-01-01", "c58cf46529caa1518d03ca536f6e02c70b954c083c53369095699f2f59e0c9e8"),
    ("Саша", "2000-02-29", "990b8238a6ee1f5c4c83fcb16965e78be388a0d3de6efce9e67adeaefd3f26da"),
)


def test_sections_preserve_canonical_text():
    for name, date, digest in EXPECTED:
        portrait = build_portrait(name, date)
        assert hashlib.sha256(portrait["text"].encode()).hexdigest() == digest
        assert "\n\n".join(block["text"] for block in portrait["sections"]) == portrait["text"]
        assert [block["id"] for block in portrait["sections"]] == [
            "intro", "talents", "money", "relationships", "balance", "growth",
        ]


def test_empty_money_section_does_not_shift_later_topics():
    import portrait_narrative
    position = portrait_narrative._position
    with patch.object(portrait_narrative, "_position", side_effect=lambda archetypes, number, key: "" if key == "money" else position(archetypes, number, key)):
        portrait = build_portrait(*EXPECTED[0][:2])
    assert [block["id"] for block in portrait["sections"]] == [
        "intro", "talents", "relationships", "balance", "growth",
    ]
    assert "\n\n".join(block["text"] for block in portrait["sections"]) == portrait["text"]
