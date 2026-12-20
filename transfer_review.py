"""Web orders only. Telegram is a private operator console."""
import asyncio
import os
import secrets
from contextlib import closing

import psycopg2
from telegram import InlineKeyboardButton as Button, InlineKeyboardMarkup as Keys


def connect():
    return closing(psycopg2.connect(os.environ["DATABASE_URL"], connect_timeout=4))


def reserve(code, ref, source):
    with connect() as db, db, db.cursor() as cur:
        cur.execute("""CREATE TABLE IF NOT EXISTS transfer_review (
          reference TEXT PRIMARY KEY REFERENCES web_transfer(reference),
          ticket TEXT UNIQUE NOT NULL, status TEXT NOT NULL, source TEXT NOT NULL,
          updated TIMESTAMPTZ NOT NULL DEFAULT now())""")
        cur.execute("""SELECT rub FROM web_transfer JOIN site_passport_pass USING(code)
            WHERE code=%s AND reference=%s AND bank_tx IS NULL AND NOT paid FOR UPDATE""", (code, ref))
        found = cur.fetchone()
        if not found:
            return None
        ticket = secrets.token_hex(12)
        cur.execute("""INSERT INTO transfer_review(reference,ticket,status,source)
            VALUES (%s,%s,'sending',%s) ON CONFLICT(reference) DO UPDATE
            SET ticket=excluded.ticket, status='sending', updated=now()
            WHERE transfer_review.status='failed'
              OR (transfer_review.status='sending' AND transfer_review.updated < now()-interval '2 minutes')
              OR (transfer_review.status='declined' AND transfer_review.updated < now()-interval '10 minutes')
            RETURNING ticket""", (ref, ticket, source))
        if cur.fetchone():
            return ticket, found[0]
        cur.execute("SELECT status FROM transfer_review WHERE reference=%s", (ref,))
        return cur.fetchone()[0]


def delivery(ticket, status):
    with connect() as db, db, db.cursor() as cur:
        cur.execute("""UPDATE transfer_review SET status=%s, updated=now()
            WHERE ticket=%s AND status='sending'""", (status, ticket))


def decide(ticket, approve):
    with connect() as db, db, db.cursor() as cur:
        cur.execute("""SELECT reference, rub, code FROM transfer_review
            JOIN web_transfer USING(reference) JOIN site_passport_pass USING(code)
            WHERE ticket=%s AND status IN ('sending','pending') AND NOT paid
              AND bank_tx IS NULL FOR UPDATE""", (ticket,))
        row = cur.fetchone()
        if not row:
            return None
        ref, rub, code = row
        if approve:
            cur.execute("UPDATE web_transfer SET bank_tx=%s WHERE code=%s", ("manual:" + ref, code))
            cur.execute("UPDATE site_passport_pass SET paid=TRUE, paid_at=now() WHERE code=%s", (code,))
        cur.execute("UPDATE transfer_review SET status=%s, updated=now() WHERE ticket=%s",
                    ("approved" if approve else "declined", ticket))
        return ref, rub


async def notify(bot, admin, ref, rub, ticket, source):
    await bot.send_message(chat_id=admin,
        text=f"Заявка с сайта · {source}\n{ref} · {rub} ₽\nПокупатель нажал «Я оплатил». "
             "Проверьте в Сбере поступление, сумму и номер в сообщении. "
             "Если номер отсутствует, не подтверждайте по одной сумме.",
        reply_markup=Keys([[Button("Проверил перевод", callback_data="wt:check:"+ticket)],
                           [Button("Не найден", callback_data="wt:no:"+ticket)]]))


def handler(admin):
    async def review(update, context):
        q = update.callback_query
        if q.from_user.id != admin or not q.message or q.message.chat.id != admin:
            await q.answer("Нет доступа")
            return
        _, action, ticket = q.data.split(":")
        await q.answer()
        if action == "check":
            await q.edit_message_reply_markup(reply_markup=Keys([
                [Button("Зачисление сверено. Открыть доступ", callback_data="wt:yes:"+ticket)],
                [Button("Не найден", callback_data="wt:no:"+ticket)]]))
            return
        if action not in ("yes", "no"):
            return
        try:
            result = await asyncio.to_thread(decide, ticket, action == "yes")
        except psycopg2.Error:
            await context.bot.send_message(chat_id=admin, text="Ошибка базы. Проверьте статус и повторите действие.")
            return
        if not result:
            await q.edit_message_text("Заявка уже обработана или устарела. Повторных изменений нет.")
            return
        status = "Веб-доступ открыт" if action == "yes" else "Перевод не найден. Доступ закрыт"
        await q.edit_message_text(f"{result[0]} · {result[1]} ₽ · {status}")
    return review
