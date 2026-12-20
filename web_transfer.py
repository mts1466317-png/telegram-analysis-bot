"""Opt-in Russian web checkout. Only a trusted operator can settle orders."""
import os
import re
import secrets
from contextlib import closing

import psycopg2


def settings():
    amount = os.getenv("WEB_TRANSFER_RUB", "3333")
    details = os.getenv("WEB_TRANSFER_DETAILS", "").strip()
    if os.getenv("WEB_TRANSFER_BANK") == "sber":
        recipient = os.getenv("WEB_TRANSFER_RECIPIENT", "").strip()
        card = re.sub(r"[ -]", "", os.getenv("WEB_TRANSFER_CARD", ""))
        if not recipient or not details or not re.fullmatch(r"[0-9]{16}(?:[0-9]{3})?", card):
            return None
        grouped = " ".join(card[i:i+4] for i in range(0, len(card), 4))
        details = f"Сбербанк\nПолучатель: {recipient}\nКарта: {grouped}\n{details}"
    if (os.getenv("WEB_TRANSFER_ENABLED") == "1" and os.getenv("DATABASE_URL")
            and re.fullmatch("[1-9][0-9]{0,5}", amount) and details):
        return int(amount), details
    return None


def order(code, amount):
    if not isinstance(code, str) or not re.fullmatch("[0-9a-f]{12}", code):
        return None
    with closing(psycopg2.connect(os.environ["DATABASE_URL"], connect_timeout=4)) as db:
        with db, db.cursor() as cur:
            cur.execute("""CREATE TABLE IF NOT EXISTS web_transfer (
                code TEXT PRIMARY KEY REFERENCES site_passport_pass(code),
                reference TEXT UNIQUE NOT NULL, rub INTEGER NOT NULL CHECK(rub>0),
                bank_tx TEXT UNIQUE, created_at TIMESTAMPTZ DEFAULT NOW())""")
            cur.execute("""INSERT INTO web_transfer(code, reference, rub)
                SELECT code, %s, %s FROM site_passport_pass WHERE code=%s AND NOT paid
                ON CONFLICT(code) DO NOTHING""", ("SP"+secrets.token_hex(6).upper(), amount, code))
            cur.execute("""SELECT reference,rub FROM web_transfer JOIN site_passport_pass USING(code)
                WHERE code=%s AND NOT paid AND bank_tx IS NULL""", (code,))
            return cur.fetchone()


def confirm(reference, rub, bank_tx):
    if not bank_tx.strip():
        raise ValueError("Missing bank transaction ID")
    with closing(psycopg2.connect(os.environ["DATABASE_URL"], connect_timeout=4)) as db:
        with db, db.cursor() as cur:
            cur.execute("""UPDATE web_transfer SET bank_tx=%s
                WHERE reference=%s AND rub=%s AND bank_tx IS NULL RETURNING code""",
                        (bank_tx.strip(), reference, rub))
            row = cur.fetchone()
            if not row:
                raise ValueError("Check reference, amount and prior confirmation")
            cur.execute("""UPDATE site_passport_pass SET paid=TRUE, paid_at=NOW()
                WHERE code=%s AND NOT paid""", row)
            if cur.rowcount != 1:
                raise ValueError("Passport already paid or missing")


if __name__ == "__main__":
    ref = input("Verified order reference: ").strip()
    amount = int(input("Settled amount (whole RUB): "))
    tx = input("Bank transaction ID: ")
    if input(f"Confirm {ref} for {amount} RUB? Type YES: ") == "YES":
        confirm(ref, amount, tx)
        print("Web access granted")
