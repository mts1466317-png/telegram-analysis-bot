"""Configuration for the obsolete manual transfer flow; off by default."""
import os
import re


def manual_card_number(*, spaced=True):
    raw = re.sub(r"[ -]", "", os.getenv("PASSPORT_MANUAL_CARD", ""))
    if not re.fullmatch(r"[0-9]{16}", raw):
        return ""
    return " ".join(raw[i:i + 4] for i in range(0, 16, 4)) if spaced else raw
