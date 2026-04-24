import sqlite3
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

DB_PATH = Path(__file__).parent / "job_tracker.db"


def _conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with _conn() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                company TEXT NOT NULL,
                role TEXT NOT NULL,
                job_url TEXT,
                job_description TEXT,
                original_resume TEXT,
                rewritten_resume TEXT,
                cover_letter TEXT,
                ats_score INTEGER,
                missing_keywords TEXT,
                status TEXT DEFAULT 'applied',
                source TEXT DEFAULT 'manual',
                applied_at TEXT,
                updated_at TEXT,
                notes TEXT
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS linkedin_credentials (
                id INTEGER PRIMARY KEY,
                email TEXT,
                password TEXT
            )
        """)
        conn.commit()


def save_application(
    company: str,
    role: str,
    job_url: str = "",
    job_description: str = "",
    original_resume: str = "",
    rewritten_resume: str = "",
    cover_letter: str = "",
    ats_score: Optional[int] = None,
    missing_keywords: Optional[list] = None,
    status: str = "applied",
    source: str = "manual",
    notes: str = "",
) -> int:
    now = datetime.now(timezone.utc).isoformat()
    with _conn() as conn:
        cur = conn.execute(
            """INSERT INTO applications
               (company, role, job_url, job_description, original_resume,
                rewritten_resume, cover_letter, ats_score, missing_keywords,
                status, source, applied_at, updated_at, notes)
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            (
                company, role, job_url, job_description, original_resume,
                rewritten_resume, cover_letter, ats_score,
                json.dumps(missing_keywords or []),
                status, source, now, now, notes,
            ),
        )
        conn.commit()
        return cur.lastrowid


def update_status(app_id: int, status: str, notes: str = "") -> bool:
    now = datetime.now(timezone.utc).isoformat()
    with _conn() as conn:
        cur = conn.execute(
            "UPDATE applications SET status=?, updated_at=?, notes=? WHERE id=?",
            (status, now, notes, app_id),
        )
        conn.commit()
        return cur.rowcount > 0


def list_applications(status_filter: str = "all", limit: int = 50) -> list[dict]:
    with _conn() as conn:
        if status_filter == "all":
            rows = conn.execute(
                "SELECT * FROM applications ORDER BY applied_at DESC LIMIT ?", (limit,)
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM applications WHERE status=? ORDER BY applied_at DESC LIMIT ?",
                (status_filter, limit),
            ).fetchall()
    return [dict(r) for r in rows]


def get_stats() -> dict:
    with _conn() as conn:
        total = conn.execute("SELECT COUNT(*) FROM applications").fetchone()[0]
        by_status = {}
        for row in conn.execute(
            "SELECT status, COUNT(*) as cnt FROM applications GROUP BY status"
        ).fetchall():
            by_status[row["status"]] = row["cnt"]
        interviews = by_status.get("interview", 0)
        responded = by_status.get("responded", 0) + interviews + by_status.get("rejected", 0)
    return {
        "total_applied": total,
        "responded": responded,
        "interviews": interviews,
        "response_rate": round(responded / total * 100, 1) if total else 0.0,
        "by_status": by_status,
    }


def save_linkedin_creds(email: str, password: str):
    with _conn() as conn:
        conn.execute("DELETE FROM linkedin_credentials")
        conn.execute(
            "INSERT INTO linkedin_credentials (id, email, password) VALUES (1,?,?)",
            (email, password),
        )
        conn.commit()


def get_linkedin_creds() -> Optional[tuple[str, str]]:
    with _conn() as conn:
        row = conn.execute("SELECT email, password FROM linkedin_credentials WHERE id=1").fetchone()
    if row:
        return row["email"], row["password"]
    return None
