"""Scheduled scarcity checks."""
from __future__ import annotations

import logging
import os
import threading
import time

from ..models import connect, init_schema
from ..service import run_scarcity_job

logger = logging.getLogger("halalit.scarcity.jobs")

_SCHEDULER = None
_LOCK = threading.Lock()


def acquire_job_lock(lock_key: str, holder: str, ttl_sec: float = 7200) -> bool:
    conn = connect()
    try:
        init_schema(conn)
        now = time.time()
        conn.execute("DELETE FROM book_scarcity_job_locks WHERE expires_at < ?", (now,))
        row = conn.execute(
            "SELECT holder, expires_at FROM book_scarcity_job_locks WHERE lock_key=?",
            (lock_key,),
        ).fetchone()
        if row and row["expires_at"] > now and row["holder"] != holder:
            return False
        conn.execute(
            """
            INSERT INTO book_scarcity_job_locks(lock_key, holder, expires_at)
            VALUES (?,?,?)
            ON CONFLICT(lock_key) DO UPDATE SET holder=excluded.holder, expires_at=excluded.expires_at
            """,
            (lock_key, holder, now + ttl_sec),
        )
        conn.commit()
        return True
    finally:
        conn.close()


def release_job_lock(lock_key: str, holder: str) -> None:
    conn = connect()
    try:
        conn.execute(
            "DELETE FROM book_scarcity_job_locks WHERE lock_key=? AND holder=?",
            (lock_key, holder),
        )
        conn.commit()
    finally:
        conn.close()


def run_scheduled_job() -> dict:
    holder = f"scarcity-{os.getpid()}"
    lock_key = "book_scarcity:main"
    if not acquire_job_lock(lock_key, holder):
        return {"ok": False, "error": "job_already_running"}
    try:
        return run_scarcity_job()
    finally:
        release_job_lock(lock_key, holder)


def start_scheduler():
    global _SCHEDULER
    if os.environ.get("HALALIT_SCARCITY_JOBS", "").strip() not in ("1", "true", "yes"):
        logger.info("scarcity jobs not started (set HALALIT_SCARCITY_JOBS=1)")
        return None
    with _LOCK:
        if _SCHEDULER is not None:
            return _SCHEDULER
        try:
            from apscheduler.schedulers.background import BackgroundScheduler
        except ImportError:
            logger.warning("APScheduler not installed — scarcity jobs disabled")
            return None
        sched = BackgroundScheduler()
        hours = int(os.environ.get("HALALIT_SCARCITY_JOB_HOURS", "24"))
        sched.add_job(
            run_scheduled_job,
            "interval",
            hours=hours,
            id="book_scarcity_checks",
            max_instances=1,
            coalesce=True,
        )
        sched.start()
        _SCHEDULER = sched
        logger.info("scarcity scheduler started (every %s hours)", hours)
        return sched