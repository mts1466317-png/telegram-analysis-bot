"""Opt-in evening and one-time reminders. Journal contents never enter this module."""
import asyncio
from datetime import datetime, time, timedelta, timezone

from telegram import InlineKeyboardButton, InlineKeyboardMarkup, WebAppInfo
import snapshot_store as store

MSK = timezone(timedelta(hours=3))


def _query(sql, args=()):
    if not store._STORE_ENABLED:
        raise RuntimeError("storage unavailable")
    with store.psycopg2.connect(store._database_url(), connect_timeout=4) as conn:
        with conn.cursor() as cur:
            cur.execute("""CREATE TABLE IF NOT EXISTS soul_diary_reminder (
                telegram_user_id BIGINT PRIMARY KEY REFERENCES soul_last_snapshot(telegram_user_id) ON DELETE CASCADE,
                last_sent DATE
            )""")
            cur.execute("""CREATE TABLE IF NOT EXISTS soul_diary_return (
                telegram_user_id BIGINT PRIMARY KEY REFERENCES soul_last_snapshot(telegram_user_id) ON DELETE CASCADE,
                ticket VARCHAR(32) NOT NULL,
                due_at TIMESTAMPTZ NOT NULL
            )""")
            cur.execute(sql, args)
            return cur.fetchall()


def preference(uid, enabled=None):
    if enabled is True:
        _query("""INSERT INTO soul_diary_reminder(telegram_user_id) VALUES (%s)
                  ON CONFLICT DO NOTHING RETURNING telegram_user_id""", (uid,))
        return True
    if enabled is False:
        _query("DELETE FROM soul_diary_reminder WHERE telegram_user_id=%s RETURNING telegram_user_id", (uid,))
        return False
    return bool(_query("SELECT 1 FROM soul_diary_reminder WHERE telegram_user_id=%s", (uid,)))


async def evening(context):
    day = datetime.now(MSK).date()
    markup = InlineKeyboardMarkup([
        [InlineKeyboardButton("Исследовать свой день", web_app=WebAppInfo(url=context.job.data))],
        [InlineKeyboardButton("Задание дня", web_app=WebAppInfo(url=f"{context.job.data}&gratitude=1"))],
    ])
    try:
        rows = await asyncio.to_thread(_query, "SELECT telegram_user_id FROM soul_diary_reminder WHERE last_sent IS DISTINCT FROM %s", (day,))
    except Exception:
        print("Diary reminder preferences unavailable", flush=True)
        return
    for (uid,) in rows:
        try:
            # Recheck consent and claim the date atomically across workers.
            if not await asyncio.to_thread(_query, """UPDATE soul_diary_reminder SET last_sent=%s
                WHERE telegram_user_id=%s AND last_sent IS DISTINCT FROM %s RETURNING telegram_user_id""", (day, uid, day)):
                continue
            await context.bot.send_message(chat_id=uid, text=(
                "✦ Небесная канцелярия\n\nКак прошёл твой день? Вспомни одну маленькую деталь, которую хочется сохранить. За что сегодня хочется сказать спасибо?"
                "\n\nОтключить напоминание можно в дневнике."
            ), reply_markup=markup)
        except Exception as exc:
            print("Diary reminder failed", type(exc).__name__, flush=True)
        await asyncio.sleep(.06)


def register(application, url):
    if application.job_queue is not None:
        application.job_queue.run_repeating(send_returns, interval=60, first=10,
            data=f"{url}?view=folio&tab=today&diary=1", name="diary_return")
        application.job_queue.run_daily(evening, time=time(21, tzinfo=MSK),
            data=f"{url}?view=folio&tab=today&diary=1", name="diary_evening")


def schedule_return(uid, ticket, delay):
    """One pending reminder per account. Only an opaque device-generated ticket leaves the journal."""
    if delay == 'cancel':
        _query("""DELETE FROM soul_diary_return WHERE telegram_user_id=%s AND ticket=%s
                  RETURNING ticket""", (uid, ticket))
        return None
    now = datetime.now(MSK)
    if delay == 'tomorrow':
        due = (now + timedelta(days=1)).replace(hour=10, minute=0, second=0, microsecond=0)
    else:
        due = now + timedelta(hours={'hour': 1, 'three': 3}[delay])
    _query("""INSERT INTO soul_diary_return (telegram_user_id, ticket, due_at) VALUES (%s,%s,%s)
              ON CONFLICT (telegram_user_id) DO UPDATE SET ticket=EXCLUDED.ticket, due_at=EXCLUDED.due_at
              RETURNING ticket""", (uid, ticket, due))
    return int(due.timestamp() * 1000)


async def send_returns(context):
    try:
        rows = await asyncio.to_thread(_query, """SELECT telegram_user_id, ticket FROM soul_diary_return
            WHERE due_at <= NOW() ORDER BY due_at LIMIT 100""")
        for uid, ticket in rows:
            # Claim once across replicas. A cancellation or replacement invalidates this ticket.
            claimed = await asyncio.to_thread(_query, """DELETE FROM soul_diary_return
                WHERE telegram_user_id=%s AND ticket=%s AND due_at<=NOW()
                RETURNING due_at > NOW() - INTERVAL '6 hours'""", (uid, ticket))
            if not claimed or not claimed[0][0]:
                continue
            try:
                markup = InlineKeyboardMarkup([[InlineKeyboardButton(
                    "Открыть дневник", web_app=WebAppInfo(url=f"{context.job.data}&revisit={ticket}")
                )]])
                await context.bot.send_message(chat_id=uid, text=(
                    "✦ Небесная канцелярия\n\nЕсли сейчас подходящий момент, можно вернуться к записи в дневнике."
                ), reply_markup=markup)
            except Exception as exc:
                print("Diary return delivery failed", type(exc).__name__, flush=True)
            await asyncio.sleep(.06)
    except Exception as exc:
        print("Diary return queue unavailable", type(exc).__name__, flush=True)
