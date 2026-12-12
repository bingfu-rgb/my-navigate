#!/usr/bin/env python3
import base64
import json
import re
import secrets
import socket
import sqlite3
import sys
import threading
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, unquote, urlencode, urlparse
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "nav.sqlite"
PORT = 8000
USER_AGENT = "Mozilla/5.0 PersonalNav/1.0"
socket.setdefaulttimeout(3)
CATEGORIES = ("work", "learn", "life")
DEFAULT_BOOKMARKS = {
    "work": [
        {"id": "w1", "name": "GitHub", "url": "https://github.com", "desc": "代码托管与协作"},
        {"id": "w2", "name": "Notion", "url": "https://www.notion.so", "desc": "笔记与项目管理"},
    ],
    "learn": [
        {"id": "l1", "name": "MDN", "url": "https://developer.mozilla.org", "desc": "Web 开发参考文档"},
        {"id": "l2", "name": "Stack Overflow", "url": "https://stackoverflow.com", "desc": "编程问答社区"},
    ],
    "life": [
        {"id": "p1", "name": "Bilibili", "url": "https://www.bilibili.com", "desc": "视频与兴趣内容"},
        {"id": "p2", "name": "豆瓣", "url": "https://www.douban.com", "desc": "书影音与社区"},
    ],
}

_lock = threading.Lock()
_icon_mem = {}
_fetch_lock = threading.Lock()
_fetch_events = {}
_fetch_pool = ThreadPoolExecutor(max_workers=8)
ICON_HOST_ALIASES = {
    "office.com": "office.com",
    "office365.com": "office.com",
    "microsoft365.com": "office.com",
    "outlook.office.com": "office.com",
    "outlook.office365.com": "office.com",
    "www.office.com": "office.com",
    "www.office365.com": "office.com",
    "www.microsoft365.com": "office.com",
    "quark.sm.cn": "quark.cn",
    "www.quark.cn": "quark.cn",
    "myquark.cn": "quark.cn",
    "www.myquark.cn": "quark.cn",
    "sm.cn": "m.sm.cn",
    "www.sm.cn": "m.sm.cn",
    "yz.m.sm.cn": "m.sm.cn",
}
ICON_DIRECT = {
    "quark.cn": [
        "https://gw.alicdn.com/imgextra/i3/O1CN018r2tKf28YP7ev0fPF_!!6000000007944-2-tps-48-48.png",
        "https://quark.sm.cn/favicon.ico",
        "https://cdn1.sm.cn/L1/272/1990/favicon/favicon.ico",
    ],
    "m.sm.cn": [
        "https://cdn1.sm.cn/L1/272/1990/favicon/favicon.ico",
        "https://quark.sm.cn/favicon.ico",
    ],
}


def connect():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS favicons (
            host TEXT PRIMARY KEY,
            mime TEXT NOT NULL,
            data BLOB NOT NULL,
            updated_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS bookmarks (
            id TEXT PRIMARY KEY,
            category TEXT NOT NULL,
            name TEXT NOT NULL,
            url TEXT NOT NULL,
            desc TEXT NOT NULL,
            position INTEGER NOT NULL,
            deleted INTEGER NOT NULL DEFAULT 0
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS schedules (
            id TEXT PRIMARY KEY,
            date TEXT NOT NULL,
            time TEXT NOT NULL,
            type TEXT NOT NULL,
            title TEXT NOT NULL,
            message TEXT NOT NULL,
            duration INTEGER NOT NULL DEFAULT 3,
            repeats INTEGER NOT NULL DEFAULT 3,
            done INTEGER NOT NULL DEFAULT 0,
            created_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))
        )
        """
    )
    cols = {row[1] for row in conn.execute("PRAGMA table_info(schedules)")}
    if "duration" not in cols:
        conn.execute("ALTER TABLE schedules ADD COLUMN duration INTEGER NOT NULL DEFAULT 3")
    if "repeats" not in cols:
        conn.execute("ALTER TABLE schedules ADD COLUMN repeats INTEGER NOT NULL DEFAULT 3")
    if "done" not in cols:
        conn.execute("ALTER TABLE schedules ADD COLUMN done INTEGER NOT NULL DEFAULT 0")
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS usage_stats (
            day TEXT NOT NULL,
            kind TEXT NOT NULL,
            key TEXT NOT NULL,
            name TEXT NOT NULL,
            count INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY (day, kind, key)
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS usage_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            day TEXT NOT NULL,
            time TEXT NOT NULL,
            kind TEXT NOT NULL,
            key TEXT NOT NULL,
            name TEXT NOT NULL,
            created_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))
        )
        """
    )
    event_cols = {row[1] for row in conn.execute("PRAGMA table_info(usage_events)")}
    if "artist" not in event_cols:
        conn.execute("ALTER TABLE usage_events ADD COLUMN artist TEXT NOT NULL DEFAULT ''")
    if "percent" not in event_cols:
        conn.execute("ALTER TABLE usage_events ADD COLUMN percent INTEGER NOT NULL DEFAULT 0")
    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_usage_events_day ON usage_events(day, time, id)"
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS checkins (
            day TEXT PRIMARY KEY,
            created_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS diary_entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            day TEXT NOT NULL,
            time TEXT NOT NULL,
            created_at INTEGER NOT NULL,
            content TEXT NOT NULL,
            city TEXT NOT NULL DEFAULT '',
            weather TEXT NOT NULL DEFAULT '',
            temp REAL,
            temp_max REAL,
            temp_min REAL,
            mood TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL DEFAULT '',
            images TEXT NOT NULL DEFAULT '[]'
        )
        """
    )
    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_diary_created ON diary_entries(created_at DESC)"
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS ledger_entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            day TEXT NOT NULL,
            time TEXT NOT NULL,
            created_at INTEGER NOT NULL,
            kind TEXT NOT NULL,
            amount INTEGER NOT NULL,
            channel TEXT NOT NULL,
            category TEXT NOT NULL,
            note TEXT NOT NULL DEFAULT ''
        )
        """
    )
    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_ledger_day ON ledger_entries(day DESC, id DESC)"
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS ledger_dicts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            kind TEXT NOT NULL,
            key TEXT NOT NULL,
            name TEXT NOT NULL,
            builtin INTEGER NOT NULL DEFAULT 0,
            UNIQUE(kind, key)
        )
        """
    )
    seed_ledger_dicts(conn)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS asset_entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            kind TEXT NOT NULL,
            name TEXT NOT NULL,
            amount INTEGER NOT NULL,
            note TEXT NOT NULL DEFAULT '',
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL
        )
        """
    )
    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_asset_kind ON asset_entries(kind, id DESC)"
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS family_members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            relation TEXT NOT NULL,
            phone TEXT NOT NULL DEFAULT '',
            birthday TEXT NOT NULL DEFAULT '',
            note TEXT NOT NULL DEFAULT '',
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS relative_members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            relation TEXT NOT NULL,
            phone TEXT NOT NULL DEFAULT '',
            birthday TEXT NOT NULL DEFAULT '',
            note TEXT NOT NULL DEFAULT '',
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS chore_entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            kind TEXT NOT NULL,
            title TEXT NOT NULL,
            member_id INTEGER NOT NULL DEFAULT 0,
            day TEXT NOT NULL,
            done INTEGER NOT NULL DEFAULT 0,
            note TEXT NOT NULL DEFAULT '',
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL
        )
        """
    )
    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_chore_day ON chore_entries(done, day, id DESC)"
    )
    conn.commit()
    return conn


def empty_groups():
    return {key: [] for key in CATEGORIES}


def hostname_of(url: str) -> str:
    try:
        return (urlparse(url).hostname or "").strip().lower()
    except ValueError:
        return ""


def canonical_icon_host(host: str) -> str:
    host = (host or "").strip().lower()
    if host.startswith("www."):
        host = host[4:]
    return ICON_HOST_ALIASES.get(host, host)


def data_uri(mime: str, data: bytes) -> str:
    return "data:%s;base64,%s" % (mime or "image/x-icon", base64.b64encode(data).decode("ascii"))


def load_icon_map(conn):
    icons = {}
    for row in conn.execute("SELECT host, mime, data FROM favicons"):
        host = (row["host"] or "").lower()
        pair = (row["mime"], row["data"])
        icons[host] = pair
        _icon_mem[host] = pair
    return icons


def item_from_row(row, icons=None):
    item = {
        "id": row["id"],
        "name": row["name"],
        "url": row["url"],
        "desc": row["desc"],
    }
    host = canonical_icon_host(hostname_of(row["url"]))
    cached = (icons or {}).get(host) or _icon_mem.get(host)
    if cached:
        item["icon"] = data_uri(cached[0], cached[1])
    return item


def seed_defaults(conn):
    for category, items in DEFAULT_BOOKMARKS.items():
        for index, item in enumerate(items):
            conn.execute(
                """
                INSERT INTO bookmarks(id, category, name, url, desc, position, deleted)
                VALUES (?, ?, ?, ?, ?, ?, 0)
                """,
                (item["id"], category, item["name"], item["url"], item["desc"], index),
            )
    conn.commit()


def load_state():
    with _lock:
        conn = connect()
        try:
            count = conn.execute("SELECT COUNT(*) FROM bookmarks").fetchone()[0]
            if count == 0:
                seed_defaults(conn)
            bookmarks = empty_groups()
            trash = empty_groups()
            icons = load_icon_map(conn)
            rows = conn.execute(
                """
                SELECT id, category, name, url, desc, position, deleted
                FROM bookmarks
                ORDER BY deleted, category, position, id
                """
            ).fetchall()
            for row in rows:
                category = row["category"]
                if category not in bookmarks:
                    continue
                target = trash if row["deleted"] else bookmarks
                target[category].append(item_from_row(row, icons))
            return {"bookmarks": bookmarks, "trash": trash}
        finally:
            conn.close()


def save_state(payload):
    bookmarks = payload.get("bookmarks") or {}
    trash = payload.get("trash") or {}
    with _lock:
        conn = connect()
        try:
            conn.execute("DELETE FROM bookmarks")
            seen = set()
            for deleted, source in ((0, bookmarks), (1, trash)):
                for category in CATEGORIES:
                    items = source.get(category) or []
                    if not isinstance(items, list):
                        continue
                    for index, item in enumerate(items):
                        if not isinstance(item, dict):
                            continue
                        item_id = str(item.get("id") or "").strip()
                        name = str(item.get("name") or "").strip()
                        url = str(item.get("url") or "").strip()
                        desc = str(item.get("desc") or "").strip()
                        if not item_id or item_id in seen or not name or not url or not desc:
                            continue
                        seen.add(item_id)
                        conn.execute(
                            """
                            INSERT INTO bookmarks(id, category, name, url, desc, position, deleted)
                            VALUES (?, ?, ?, ?, ?, ?, ?)
                            """,
                            (item_id, category, name, url, desc, index, deleted),
                        )
            conn.commit()
        finally:
            conn.close()
    return load_state()


DAY_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$")
USAGE_KINDS = {"module", "visit", "music"}


def parse_day(value, fallback=None):
    text = str(value or "").strip()
    if not DAY_RE.match(text):
        return fallback
    try:
        datetime.strptime(text, "%Y-%m-%d")
    except ValueError:
        return fallback
    return text


CHINA_TZ = timezone(timedelta(hours=8))


def today_local():
    return datetime.now(CHINA_TZ).date().isoformat()


def now_utc():
    return datetime.now(timezone.utc)


def now_local_time():
    return datetime.now(CHINA_TZ).strftime("%H:%M:%S")


def parse_time(value, fallback=None):
    text = str(value or "").strip()
    if not TIME_RE.match(text):
        return fallback
    if len(text) == 5:
        return f"{text}:00"
    return text


def parse_at(value):
    text = str(value or "").strip()
    if not text:
        return None
    try:
        if text.endswith("Z"):
            text = text[:-1] + "+00:00"
        at = datetime.fromisoformat(text)
        if at.tzinfo is None:
            at = at.replace(tzinfo=timezone.utc)
        return at.astimezone(timezone.utc)
    except ValueError:
        return None


def normalize_usage_key(kind, key):
    text = str(key or "").strip()
    if kind != "visit" or not text:
        return text
    try:
        parsed = urlparse(text if "://" in text else f"https://{text}")
        host = (parsed.hostname or "").lower()
        if host.startswith("www."):
            host = host[4:]
        if not host:
            return text.rstrip("/").lower()
        path = (parsed.path or "").rstrip("/")
        netloc = host if parsed.port in (None, 80, 443) else f"{host}:{parsed.port}"
        query = f"?{parsed.query}" if parsed.query else ""
        scheme = (parsed.scheme or "https").lower()
        return f"{scheme}://{netloc}{path}{query}"
    except Exception:
        return text.rstrip("/").lower()


def migrate_usage_keys():
    with _lock:
        conn = connect()
        try:
            rows = conn.execute(
                "SELECT day, kind, key, name, count FROM usage_stats"
            ).fetchall()
            merged = {}
            changed = False
            for row in rows:
                key = normalize_usage_key(row["kind"], row["key"])
                if key != row["key"]:
                    changed = True
                ident = (row["day"], row["kind"], key)
                if ident in merged:
                    changed = True
                    merged[ident]["count"] += int(row["count"] or 0)
                    merged[ident]["name"] = row["name"] or merged[ident]["name"]
                else:
                    merged[ident] = {
                        "name": row["name"],
                        "count": int(row["count"] or 0),
                    }
            if not changed:
                return
            conn.execute("DELETE FROM usage_stats")
            for (day, kind, key), item in merged.items():
                conn.execute(
                    """
                    INSERT INTO usage_stats(day, kind, key, name, count)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (day, kind, key, item["name"], item["count"]),
                )
            conn.commit()
        finally:
            conn.close()


def increment_usage(payload):
    kind = str(payload.get("kind") or "").strip()
    key = normalize_usage_key(kind, payload.get("key"))
    name = str(payload.get("name") or "").strip() or key
    artist = str(payload.get("artist") or "").strip()
    percent = clamp_int(payload.get("percent"), 0, 100, 0)
    at = parse_at(payload.get("at")) or now_utc()
    created_at = int(at.timestamp())
    day = parse_day(payload.get("day"), at.date().isoformat())
    time_text = parse_time(payload.get("time"), at.strftime("%H:%M:%S"))
    if kind not in USAGE_KINDS or not key:
        raise ValueError("invalid payload")
    with _lock:
        conn = connect()
        try:
            if kind == "music":
                event_id = payload.get("id")
                try:
                    event_id = int(event_id) if event_id not in (None, "") else None
                except (TypeError, ValueError):
                    event_id = None
                if event_id:
                    conn.execute(
                        """
                        UPDATE usage_events
                        SET percent = ?, name = ?, artist = ?
                        WHERE id = ? AND kind = 'music'
                        """,
                        (percent, name, artist, event_id),
                    )
                    conn.commit()
                    row = conn.execute(
                        """
                        SELECT id, day, time, kind, key, name, artist, percent, created_at
                        FROM usage_events
                        WHERE id = ? AND kind = 'music'
                        """,
                        (event_id,),
                    ).fetchone()
                    if row is not None:
                        return {
                            "id": row["id"],
                            "day": row["day"],
                            "time": row["time"],
                            "at": datetime.fromtimestamp(int(row["created_at"] or 0), timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ") if row["created_at"] else "",
                            "kind": row["kind"],
                            "key": row["key"],
                            "name": row["name"],
                            "artist": row["artist"] or "",
                            "percent": int(row["percent"] or 0),
                        }
                cursor = conn.execute(
                    """
                    INSERT INTO usage_events(day, time, kind, key, name, artist, percent, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (day, time_text, kind, key, name, artist, percent, created_at),
                )
                conn.commit()
                return {
                    "id": cursor.lastrowid,
                    "day": day,
                    "time": time_text,
                    "at": at.strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "kind": kind,
                    "key": key,
                    "name": name,
                    "artist": artist,
                    "percent": percent,
                }
            conn.execute(
                """
                INSERT INTO usage_stats(day, kind, key, name, count)
                VALUES (?, ?, ?, ?, 1)
                ON CONFLICT(day, kind, key) DO UPDATE SET
                    count = count + 1,
                    name = excluded.name
                """,
                (day, kind, key, name),
            )
            conn.execute(
                """
                INSERT INTO usage_events(day, time, kind, key, name, artist, percent, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (day, time_text, kind, key, name, artist, percent, created_at),
            )
            conn.commit()
            row = conn.execute(
                """
                SELECT day, kind, key, name, count
                FROM usage_stats
                WHERE day = ? AND kind = ? AND key = ?
                """,
                (day, kind, key),
            ).fetchone()
            result = dict(row)
            result["time"] = time_text
            result["at"] = at.strftime("%Y-%m-%dT%H:%M:%SZ")
            return result
        finally:
            conn.close()


def load_usage(from_day, to_day):
    with _lock:
        conn = connect()
        try:
            rows = conn.execute(
                """
                SELECT day, kind, key, name, count
                FROM usage_stats
                WHERE day >= ? AND day <= ?
                ORDER BY day, kind, key
                """,
                (from_day, to_day),
            ).fetchall()
            modules = []
            visits = []
            for row in rows:
                item = {
                    "day": row["day"],
                    "key": row["key"],
                    "name": row["name"],
                    "count": int(row["count"] or 0),
                }
                if row["kind"] == "visit":
                    visits.append(item)
                else:
                    modules.append(item)
            event_rows = conn.execute(
                """
                SELECT id, day, time, kind, key, name, artist, percent, created_at
                FROM usage_events
                WHERE day >= ? AND day <= ?
                ORDER BY created_at DESC, id DESC
                """,
                (from_day, to_day),
            ).fetchall()
            events = []
            for row in event_rows:
                created_at = int(row["created_at"] or 0)
                at = datetime.fromtimestamp(created_at, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ") if created_at else ""
                events.append(
                    {
                        "id": row["id"],
                        "day": row["day"],
                        "time": row["time"],
                        "kind": row["kind"],
                        "key": row["key"],
                        "name": row["name"],
                        "artist": row["artist"] or "",
                        "percent": int(row["percent"] or 0),
                        "created_at": created_at,
                        "at": at,
                    }
                )
            return {
                "from": from_day,
                "to": to_day,
                "modules": modules,
                "visits": visits,
                "events": events,
            }
        finally:
            conn.close()


def load_checkins():
    with _lock:
        conn = connect()
        try:
            rows = conn.execute(
                "SELECT day, created_at FROM checkins ORDER BY day"
            ).fetchall()
            days = [row["day"] for row in rows]
            today = today_local()
            return {
                "today": today,
                "checked_today": today in days,
                "points": len(days),
                "days": days,
            }
        finally:
            conn.close()


def save_checkin():
    today = today_local()
    with _lock:
        conn = connect()
        try:
            cursor = conn.execute(
                "INSERT OR IGNORE INTO checkins(day) VALUES (?)",
                (today,),
            )
            created = cursor.rowcount > 0
            conn.commit()
            count = conn.execute("SELECT COUNT(*) FROM checkins").fetchone()[0]
            return {
                "today": today,
                "checked_today": True,
                "created": created,
                "points": int(count or 0),
                "days": [
                    row[0]
                    for row in conn.execute("SELECT day FROM checkins ORDER BY day").fetchall()
                ],
            }
        finally:
            conn.close()


def clamp_int(value, low, high, default):
    try:
        number = int(value)
    except (TypeError, ValueError):
        return default
    return max(low, min(high, number))


DIARY_MAX_CHARS = 1000
DIARY_MAX_IMAGES = 9
DIARY_MAX_IMAGE_BYTES = 5 * 1024 * 1024
DIARY_IMAGE_RE = re.compile(
    r"^data:image/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=\s]+)$",
    re.IGNORECASE,
)
DIARY_UPLOAD_DIR = ROOT / "uploads" / "diary"


def diary_image_url(name):
    return f"/uploads/diary/{name}"


def save_diary_images(images):
    if not isinstance(images, list):
        return []
    if len(images) > DIARY_MAX_IMAGES:
        raise ValueError("too many images")
    saved = []
    for data_url in images:
        if not isinstance(data_url, str):
            raise ValueError("invalid image")
        match = DIARY_IMAGE_RE.match(data_url.strip())
        if not match:
            raise ValueError("invalid image")
        ext = match.group(1).lower()
        if ext == "jpg":
            ext = "jpeg"
        try:
            raw = base64.b64decode(re.sub(r"\s+", "", match.group(2)), validate=True)
        except (ValueError, TypeError):
            raise ValueError("invalid image")
        if not raw or len(raw) > DIARY_MAX_IMAGE_BYTES:
            raise ValueError("image too large")
        DIARY_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
        name = f"{int(now_utc().timestamp())}-{secrets.token_hex(4)}.{ext}"
        (DIARY_UPLOAD_DIR / name).write_bytes(raw)
        saved.append(name)
    return saved


def remove_diary_images(names):
    for name in names:
        if not isinstance(name, str) or "/" in name or "\\" in name or name.startswith("."):
            continue
        path = DIARY_UPLOAD_DIR / name
        try:
            path.unlink()
        except OSError:
            pass


def diary_row(row):
    try:
        images = json.loads(row["images"] or "[]")
    except (ValueError, TypeError):
        images = []
    return {
        "id": row["id"],
        "day": row["day"],
        "time": row["time"],
        "created_at": int(row["created_at"] or 0),
        "content": row["content"],
        "city": row["city"] or "",
        "weather": row["weather"] or "",
        "temp": row["temp"],
        "temp_max": row["temp_max"],
        "temp_min": row["temp_min"],
        "mood": row["mood"] or "",
        "status": row["status"] or "",
        "images": [diary_image_url(name) for name in images if isinstance(name, str)],
    }


def load_diary():
    with _lock:
        conn = connect()
        try:
            rows = conn.execute(
                """
                SELECT id, day, time, created_at, content, city, weather, temp,
                       temp_max, temp_min, mood, status, images
                FROM diary_entries
                ORDER BY created_at DESC, id DESC
                LIMIT 200
                """
            ).fetchall()
            return {"entries": [diary_row(row) for row in rows]}
        finally:
            conn.close()


def save_diary(payload):
    content = str(payload.get("content") or "").strip()
    if not content:
        raise ValueError("content required")
    if len(content) > DIARY_MAX_CHARS:
        raise ValueError("content too long")
    city = str(payload.get("city") or "").strip()[:60]
    weather = str(payload.get("weather") or "").strip()[:40]
    mood = str(payload.get("mood") or "").strip()[:20]
    status = str(payload.get("status") or "").strip()[:20]

    def number(key):
        value = payload.get(key)
        if value is None or value == "":
            return None
        try:
            return float(value)
        except (TypeError, ValueError):
            return None

    temp = number("temp")
    temp_max = number("temp_max")
    temp_min = number("temp_min")
    at = now_utc()
    day = at.astimezone().strftime("%Y-%m-%d")
    time_text = at.astimezone().strftime("%H:%M:%S")
    created_at = int(at.timestamp())
    image_names = save_diary_images(payload.get("images") or [])
    with _lock:
        conn = connect()
        try:
            cursor = conn.execute(
                """
                INSERT INTO diary_entries(day, time, created_at, content, city, weather,
                                          temp, temp_max, temp_min, mood, status, images)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    day,
                    time_text,
                    created_at,
                    content,
                    city,
                    weather,
                    temp,
                    temp_max,
                    temp_min,
                    mood,
                    status,
                    json.dumps(image_names, ensure_ascii=False),
                ),
            )
            conn.commit()
            row = conn.execute(
                """
                SELECT id, day, time, created_at, content, city, weather, temp,
                       temp_max, temp_min, mood, status, images
                FROM diary_entries WHERE id = ?
                """,
                (cursor.lastrowid,),
            ).fetchone()
            return diary_row(row)
        finally:
            conn.close()


LEDGER_KINDS = {"expense", "income"}
LEDGER_CHANNELS = {
    "alipay": "支付宝",
    "wechat": "微信",
    "bank": "银行储蓄卡",
    "credit": "信用卡",
    "cash": "现金",
    "other": "其他",
}
LEDGER_EXPENSE_CATS = {
    "food": "餐饮",
    "transport": "交通",
    "shopping": "购物",
    "housing": "住房",
    "medical": "医疗",
    "education": "教育",
    "fun": "娱乐",
    "gift": "人情",
    "other": "其他",
}
LEDGER_INCOME_CATS = {
    "salary": "工资",
    "bonus": "奖金",
    "refund": "报销",
    "invest": "理财",
    "gift": "红包",
    "other": "其他",
}
LEDGER_NOTE_MAX = 200
LEDGER_DICT_KINDS = {"channel", "expense", "income"}
LEDGER_DICT_NAME_MAX = 20
LEDGER_DICT_MAX = 40


def seed_ledger_dicts(conn):
    rows = [("channel", key, name, 1) for key, name in LEDGER_CHANNELS.items()]
    rows += [("expense", key, name, 1) for key, name in LEDGER_EXPENSE_CATS.items()]
    rows += [("income", key, name, 1) for key, name in LEDGER_INCOME_CATS.items()]
    conn.executemany(
        "INSERT OR IGNORE INTO ledger_dicts(kind, key, name, builtin) VALUES (?, ?, ?, ?)",
        rows,
    )


def dict_map(rows):
    return {row["key"]: row["name"] for row in rows}


def load_ledger_dicts(conn=None):
    own = conn is None
    if own:
        conn = connect()
    try:
        rows = conn.execute(
            "SELECT kind, key, name FROM ledger_dicts ORDER BY builtin DESC, id ASC"
        ).fetchall()
        channels = dict_map([row for row in rows if row["kind"] == "channel"]) or dict(LEDGER_CHANNELS)
        expense = dict_map([row for row in rows if row["kind"] == "expense"]) or dict(LEDGER_EXPENSE_CATS)
        income = dict_map([row for row in rows if row["kind"] == "income"]) or dict(LEDGER_INCOME_CATS)
        return {
            "channels": channels,
            "expense_categories": expense,
            "income_categories": income,
        }
    finally:
        if own:
            conn.close()


def ledger_categories(kind, dicts=None):
    data = dicts or load_ledger_dicts()
    return data["income_categories"] if kind == "income" else data["expense_categories"]


def parse_ledger_amount(value):
    text = str(value or "").strip().replace(",", "")
    if not text:
        raise ValueError("amount required")
    try:
        yuan = float(text)
    except (TypeError, ValueError):
        raise ValueError("invalid amount")
    if yuan <= 0 or yuan > 99999999.99:
        raise ValueError("invalid amount")
    cents = int(round(yuan * 100))
    if cents <= 0:
        raise ValueError("invalid amount")
    return cents


def ledger_row(row, dicts=None):
    data = dicts or load_ledger_dicts()
    kind = row["kind"]
    channel = row["channel"]
    category = row["category"]
    cats = ledger_categories(kind, data)
    return {
        "id": row["id"],
        "day": row["day"],
        "time": row["time"],
        "created_at": int(row["created_at"] or 0),
        "kind": kind,
        "amount": int(row["amount"] or 0),
        "channel": channel,
        "channel_name": data["channels"].get(channel, channel),
        "category": category,
        "category_name": cats.get(category, category),
        "note": row["note"] or "",
    }


def month_range(month_text):
    text = str(month_text or "").strip()
    try:
        start = datetime.strptime(text + "-01", "%Y-%m-%d").date()
    except ValueError:
        start = date.today().replace(day=1)
    if start.month == 12:
        end = date(start.year + 1, 1, 1)
    else:
        end = date(start.year, start.month + 1, 1)
    last = (end.toordinal() - 1)
    last_day = date.fromordinal(last).isoformat()
    return start.isoformat(), last_day, start.strftime("%Y-%m")


def ledger_summary(entries, dicts=None):
    data = dicts or load_ledger_dicts()
    income = 0
    expense = 0
    names = dict(data["channels"])
    by_channel = {key: {"income": 0, "expense": 0} for key in names}
    by_category = {}
    by_day = {}
    for item in entries:
        amount = int(item["amount"] or 0)
        kind = item["kind"] if item["kind"] in LEDGER_KINDS else "expense"
        if kind == "income":
            income += amount
        else:
            expense += amount
        channel = item["channel"]
        if channel not in by_channel:
            by_channel[channel] = {"income": 0, "expense": 0}
            names[channel] = item.get("channel_name") or channel
        by_channel[channel][kind] += amount
        cat_key = item["category"]
        bucket = by_category.setdefault(cat_key, {
            "key": cat_key,
            "name": item["category_name"],
            "kind": kind,
            "amount": 0,
        })
        bucket["amount"] += amount
        day = item.get("day") or ""
        if day:
            day_bucket = by_day.setdefault(day, {"income": 0, "expense": 0})
            day_bucket[kind] += amount
    return {
        "income": income,
        "expense": expense,
        "balance": income - expense,
        "by_channel": [
            {
                "key": key,
                "name": names.get(key, key),
                "income": by_channel[key]["income"],
                "expense": by_channel[key]["expense"],
            }
            for key in by_channel
            if by_channel[key]["income"] or by_channel[key]["expense"]
        ],
        "by_category": sorted(by_category.values(), key=lambda item: item["amount"], reverse=True),
        "by_day": [
            {"day": day, "income": by_day[day]["income"], "expense": by_day[day]["expense"]}
            for day in sorted(by_day)
        ],
    }


def ledger_sum_item(row, dicts):
    kind = row["kind"] if row["kind"] in LEDGER_KINDS else "expense"
    channel = row["channel"]
    category = row["category"]
    cats = ledger_categories(kind, dicts)
    return {
        "day": row["day"],
        "kind": kind,
        "amount": int(row["amount"] or 0),
        "channel": channel,
        "channel_name": dicts["channels"].get(channel, channel),
        "category": category,
        "category_name": cats.get(category, category),
    }


def load_ledger(month=None, from_day=None, to_day=None, include_entries=True):
    if from_day and to_day:
        start, end = from_day, to_day
        month_text = start[:7]
    else:
        start, end, month_text = month_range(month)
    with _lock:
        conn = connect()
        try:
            dicts = load_ledger_dicts(conn)
            sum_rows = conn.execute(
                """
                SELECT day, kind, amount, channel, category
                FROM ledger_entries
                WHERE day >= ? AND day <= ?
                """,
                (start, end),
            ).fetchall()
            summary = ledger_summary([ledger_sum_item(row, dicts) for row in sum_rows], dicts)
            entries = []
            if include_entries:
                rows = conn.execute(
                    """
                    SELECT id, day, time, created_at, kind, amount, channel, category, note
                    FROM ledger_entries
                    WHERE day >= ? AND day <= ?
                    ORDER BY day DESC, time DESC, id DESC
                    LIMIT 1000
                    """,
                    (start, end),
                ).fetchall()
                entries = [ledger_row(row, dicts) for row in rows]
            return {
                "month": month_text,
                "from": start,
                "to": end,
                "entries": entries,
                "summary": summary,
                "channels": dicts["channels"],
                "expense_categories": dicts["expense_categories"],
                "income_categories": dicts["income_categories"],
            }
        finally:
            conn.close()


def parse_ledger_fields(payload, dicts):
    kind = str(payload.get("kind") or "expense").strip()
    if kind not in LEDGER_KINDS:
        raise ValueError("invalid kind")
    channel = str(payload.get("channel") or "").strip()
    if channel not in dicts["channels"]:
        raise ValueError("invalid channel")
    cats = ledger_categories(kind, dicts)
    category = str(payload.get("category") or "").strip()
    if category not in cats:
        raise ValueError("invalid category")
    note = str(payload.get("note") or "").strip()
    if len(note) > LEDGER_NOTE_MAX:
        raise ValueError("note too long")
    amount = parse_ledger_amount(payload.get("amount"))
    day = parse_day(payload.get("day"), today_local())
    time_text = parse_time(payload.get("time"), now_local_time())
    return kind, channel, category, note, amount, day, time_text


def fetch_ledger_row(conn, entry_id, dicts):
    row = conn.execute(
        """
        SELECT id, day, time, created_at, kind, amount, channel, category, note
        FROM ledger_entries WHERE id = ?
        """,
        (entry_id,),
    ).fetchone()
    return ledger_row(row, dicts) if row else None


def save_ledger(payload):
    with _lock:
        conn = connect()
        try:
            dicts = load_ledger_dicts(conn)
            kind, channel, category, note, amount, day, time_text = parse_ledger_fields(payload, dicts)
            created_at = int(now_utc().timestamp())
            cursor = conn.execute(
                """
                INSERT INTO ledger_entries(day, time, created_at, kind, amount, channel, category, note)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (day, time_text, created_at, kind, amount, channel, category, note),
            )
            conn.commit()
            return fetch_ledger_row(conn, cursor.lastrowid, dicts)
        finally:
            conn.close()


def update_ledger(payload):
    try:
        entry_id = int(payload.get("id"))
    except (TypeError, ValueError):
        raise ValueError("invalid id")
    with _lock:
        conn = connect()
        try:
            dicts = load_ledger_dicts(conn)
            kind, channel, category, note, amount, day, time_text = parse_ledger_fields(payload, dicts)
            cursor = conn.execute(
                """
                UPDATE ledger_entries
                SET day = ?, time = ?, kind = ?, amount = ?, channel = ?, category = ?, note = ?
                WHERE id = ?
                """,
                (day, time_text, kind, amount, channel, category, note, entry_id),
            )
            conn.commit()
            if cursor.rowcount <= 0:
                return None
            return fetch_ledger_row(conn, entry_id, dicts)
        finally:
            conn.close()


def add_ledger_dict(payload):
    kind = str(payload.get("kind") or "").strip()
    if kind not in LEDGER_DICT_KINDS:
        raise ValueError("invalid dict kind")
    name = str(payload.get("name") or "").strip()
    if not name or len(name) > LEDGER_DICT_NAME_MAX:
        raise ValueError("invalid name")
    with _lock:
        conn = connect()
        try:
            count = conn.execute(
                "SELECT COUNT(*) AS n FROM ledger_dicts WHERE kind = ?",
                (kind,),
            ).fetchone()["n"]
            if count >= LEDGER_DICT_MAX:
                raise ValueError("too many options")
            exists = conn.execute(
                "SELECT id FROM ledger_dicts WHERE kind = ? AND name = ?",
                (kind, name),
            ).fetchone()
            if exists:
                raise ValueError("duplicate name")
            key = "c" + secrets.token_hex(4)
            conn.execute(
                "INSERT INTO ledger_dicts(kind, key, name, builtin) VALUES (?, ?, ?, 0)",
                (kind, key, name),
            )
            conn.commit()
            return {"kind": kind, "key": key, "name": name, "dicts": load_ledger_dicts(conn)}
        finally:
            conn.close()


def delete_ledger(entry_id):
    with _lock:
        conn = connect()
        try:
            cursor = conn.execute("DELETE FROM ledger_entries WHERE id = ?", (entry_id,))
            conn.commit()
            return cursor.rowcount > 0
        finally:
            conn.close()


ASSET_KINDS = {
    "house": "房子",
    "car": "车子",
    "deposit": "存款",
    "cash": "现金",
    "debt": "负债",
    "item": "物品",
    "other": "其他",
}
ASSET_NAME_MAX = 40
ASSET_NOTE_MAX = 200


def parse_asset_amount(value):
    text = str(value or "").strip().replace(",", "")
    if not text:
        raise ValueError("amount required")
    try:
        yuan = float(text)
    except (TypeError, ValueError):
        raise ValueError("invalid amount")
    if yuan <= 0 or yuan > 999999999.99:
        raise ValueError("invalid amount")
    cents = int(round(yuan * 100))
    if cents <= 0:
        raise ValueError("invalid amount")
    return cents


def parse_asset_fields(payload):
    kind = str(payload.get("kind") or "").strip()
    if kind not in ASSET_KINDS:
        raise ValueError("invalid kind")
    name = str(payload.get("name") or "").strip()
    if not name or len(name) > ASSET_NAME_MAX:
        raise ValueError("invalid name")
    note = str(payload.get("note") or "").strip()
    if len(note) > ASSET_NOTE_MAX:
        raise ValueError("invalid note")
    amount = parse_asset_amount(payload.get("amount"))
    return kind, name, note, amount


def asset_row(row):
    kind = row["kind"]
    return {
        "id": row["id"],
        "kind": kind,
        "kind_name": ASSET_KINDS.get(kind, kind),
        "name": row["name"] or "",
        "amount": int(row["amount"] or 0),
        "note": row["note"] or "",
        "created_at": int(row["created_at"] or 0),
        "updated_at": int(row["updated_at"] or 0),
    }


def asset_summary(entries):
    assets = 0
    debt = 0
    by_kind = {key: 0 for key in ASSET_KINDS}
    for entry in entries:
        amount = int(entry.get("amount") or 0)
        kind = entry.get("kind")
        if kind == "debt":
            debt += amount
        else:
            assets += amount
        if kind in by_kind:
            by_kind[kind] += amount
    return {
        "assets": assets,
        "debt": debt,
        "net": assets - debt,
        "by_kind": [
            {"key": key, "name": name, "amount": by_kind[key]}
            for key, name in ASSET_KINDS.items()
            if by_kind[key]
        ],
    }


def load_assets():
    with _lock:
        conn = connect()
        try:
            rows = conn.execute(
                "SELECT id, kind, name, amount, note, created_at, updated_at FROM asset_entries ORDER BY id DESC"
            ).fetchall()
            entries = [asset_row(row) for row in rows]
            return {
                "entries": entries,
                "summary": asset_summary(entries),
                "kinds": ASSET_KINDS,
            }
        finally:
            conn.close()


def save_asset(payload):
    kind, name, note, amount = parse_asset_fields(payload)
    now = int(now_utc().timestamp())
    with _lock:
        conn = connect()
        try:
            cursor = conn.execute(
                """
                INSERT INTO asset_entries(kind, name, amount, note, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (kind, name, amount, note, now, now),
            )
            conn.commit()
            row = conn.execute(
                "SELECT id, kind, name, amount, note, created_at, updated_at FROM asset_entries WHERE id = ?",
                (cursor.lastrowid,),
            ).fetchone()
            return asset_row(row)
        finally:
            conn.close()


def update_asset(payload):
    try:
        entry_id = int(payload.get("id"))
    except (TypeError, ValueError):
        raise ValueError("invalid id")
    kind, name, note, amount = parse_asset_fields(payload)
    now = int(now_utc().timestamp())
    with _lock:
        conn = connect()
        try:
            cursor = conn.execute(
                """
                UPDATE asset_entries
                SET kind = ?, name = ?, amount = ?, note = ?, updated_at = ?
                WHERE id = ?
                """,
                (kind, name, amount, note, now, entry_id),
            )
            conn.commit()
            if cursor.rowcount <= 0:
                return None
            row = conn.execute(
                "SELECT id, kind, name, amount, note, created_at, updated_at FROM asset_entries WHERE id = ?",
                (entry_id,),
            ).fetchone()
            return asset_row(row)
        finally:
            conn.close()


def delete_asset(entry_id):
    with _lock:
        conn = connect()
        try:
            cursor = conn.execute("DELETE FROM asset_entries WHERE id = ?", (entry_id,))
            conn.commit()
            return cursor.rowcount > 0
        finally:
            conn.close()


FAMILY_RELATIONS = {
    "self": "本人",
    "spouse": "配偶",
    "father": "父亲",
    "mother": "母亲",
    "son": "儿子",
    "daughter": "女儿",
    "grandpa": "爷爷",
    "grandma": "奶奶",
    "other": "其他",
}
RELATIVE_RELATIONS = {
    "relative": "亲戚",
    "friend": "朋友",
    "classmate": "同学",
    "colleague": "同事",
    "neighbor": "邻居",
    "other": "其他",
}
CHORE_KINDS = {
    "sweep": "扫地",
    "mop": "拖地",
    "dishes": "洗碗",
    "grocery": "买菜",
    "trash": "倒垃圾",
    "laundry": "洗衣",
    "cook": "做饭",
    "other": "其他",
}
PERSON_NAME_MAX = 20
PERSON_PHONE_MAX = 20
PERSON_NOTE_MAX = 200
CHORE_TITLE_MAX = 40
CHORE_NOTE_MAX = 200


def parse_optional_day(value):
    text = str(value or "").strip()
    if not text:
        return ""
    day = parse_day(text)
    if not day:
        raise ValueError("invalid day")
    return day


def parse_person_fields(payload, relations):
    name = str(payload.get("name") or "").strip()
    if not name or len(name) > PERSON_NAME_MAX:
        raise ValueError("invalid name")
    relation = str(payload.get("relation") or "").strip()
    if relation not in relations:
        raise ValueError("invalid relation")
    phone = str(payload.get("phone") or "").strip()
    if len(phone) > PERSON_PHONE_MAX:
        raise ValueError("invalid phone")
    birthday = parse_optional_day(payload.get("birthday"))
    note = str(payload.get("note") or "").strip()
    if len(note) > PERSON_NOTE_MAX:
        raise ValueError("invalid note")
    return name, relation, phone, birthday, note


def person_row(row, relations):
    relation = row["relation"]
    return {
        "id": row["id"],
        "name": row["name"] or "",
        "relation": relation,
        "relation_name": relations.get(relation, relation),
        "phone": row["phone"] or "",
        "birthday": row["birthday"] or "",
        "note": row["note"] or "",
        "created_at": int(row["created_at"] or 0),
        "updated_at": int(row["updated_at"] or 0),
    }


def load_people(table, relations):
    with _lock:
        conn = connect()
        try:
            rows = conn.execute(
                f"SELECT id, name, relation, phone, birthday, note, created_at, updated_at FROM {table} ORDER BY id DESC"
            ).fetchall()
            return {
                "entries": [person_row(row, relations) for row in rows],
                "relations": relations,
            }
        finally:
            conn.close()


def save_person(table, relations, payload):
    name, relation, phone, birthday, note = parse_person_fields(payload, relations)
    now = int(now_utc().timestamp())
    with _lock:
        conn = connect()
        try:
            cursor = conn.execute(
                f"""
                INSERT INTO {table}(name, relation, phone, birthday, note, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (name, relation, phone, birthday, note, now, now),
            )
            conn.commit()
            row = conn.execute(
                f"SELECT id, name, relation, phone, birthday, note, created_at, updated_at FROM {table} WHERE id = ?",
                (cursor.lastrowid,),
            ).fetchone()
            return person_row(row, relations)
        finally:
            conn.close()


def update_person(table, relations, payload):
    try:
        entry_id = int(payload.get("id"))
    except (TypeError, ValueError):
        raise ValueError("invalid id")
    name, relation, phone, birthday, note = parse_person_fields(payload, relations)
    now = int(now_utc().timestamp())
    with _lock:
        conn = connect()
        try:
            cursor = conn.execute(
                f"""
                UPDATE {table}
                SET name = ?, relation = ?, phone = ?, birthday = ?, note = ?, updated_at = ?
                WHERE id = ?
                """,
                (name, relation, phone, birthday, note, now, entry_id),
            )
            conn.commit()
            if cursor.rowcount <= 0:
                return None
            row = conn.execute(
                f"SELECT id, name, relation, phone, birthday, note, created_at, updated_at FROM {table} WHERE id = ?",
                (entry_id,),
            ).fetchone()
            return person_row(row, relations)
        finally:
            conn.close()


def delete_person(table, entry_id):
    with _lock:
        conn = connect()
        try:
            cursor = conn.execute(f"DELETE FROM {table} WHERE id = ?", (entry_id,))
            if table == "family_members":
                conn.execute("UPDATE chore_entries SET member_id = 0 WHERE member_id = ?", (entry_id,))
            conn.commit()
            return cursor.rowcount > 0
        finally:
            conn.close()


def load_family():
    return load_people("family_members", FAMILY_RELATIONS)


def save_family(payload):
    return save_person("family_members", FAMILY_RELATIONS, payload)


def update_family(payload):
    return update_person("family_members", FAMILY_RELATIONS, payload)


def delete_family(entry_id):
    return delete_person("family_members", entry_id)


def load_relatives():
    return load_people("relative_members", RELATIVE_RELATIONS)


def save_relative(payload):
    return save_person("relative_members", RELATIVE_RELATIONS, payload)


def update_relative(payload):
    return update_person("relative_members", RELATIVE_RELATIONS, payload)


def delete_relative(entry_id):
    return delete_person("relative_members", entry_id)


def parse_chore_fields(payload, members):
    kind = str(payload.get("kind") or "").strip()
    if kind not in CHORE_KINDS:
        raise ValueError("invalid kind")
    title = str(payload.get("title") or "").strip() or CHORE_KINDS[kind]
    if len(title) > CHORE_TITLE_MAX:
        raise ValueError("invalid title")
    try:
        member_id = int(payload.get("member_id") or 0)
    except (TypeError, ValueError):
        raise ValueError("invalid member")
    if member_id and member_id not in members:
        raise ValueError("invalid member")
    day = parse_day(payload.get("day"), today_local())
    note = str(payload.get("note") or "").strip()
    if len(note) > CHORE_NOTE_MAX:
        raise ValueError("invalid note")
    done = 1 if payload.get("done") in (1, True, "1", "true", "yes") else 0
    return kind, title, member_id, day, note, done


def chore_row(row, members):
    kind = row["kind"]
    member_id = int(row["member_id"] or 0)
    member = members.get(member_id) or {}
    return {
        "id": row["id"],
        "kind": kind,
        "kind_name": CHORE_KINDS.get(kind, kind),
        "title": row["title"] or CHORE_KINDS.get(kind, kind),
        "member_id": member_id,
        "member_name": member.get("name") or "",
        "day": row["day"] or "",
        "done": int(row["done"] or 0),
        "note": row["note"] or "",
        "created_at": int(row["created_at"] or 0),
        "updated_at": int(row["updated_at"] or 0),
    }


def chore_summary(entries):
    pending = 0
    done = 0
    today = today_local()
    today_pending = 0
    for entry in entries:
        if int(entry.get("done") or 0):
            done += 1
        else:
            pending += 1
            if entry.get("day") == today:
                today_pending += 1
    return {
        "total": len(entries),
        "pending": pending,
        "done": done,
        "today_pending": today_pending,
    }


def load_family_map(conn):
    rows = conn.execute("SELECT id, name FROM family_members ORDER BY id ASC").fetchall()
    return {int(row["id"]): {"id": int(row["id"]), "name": row["name"] or ""} for row in rows}


def load_chores():
    with _lock:
        conn = connect()
        try:
            members = load_family_map(conn)
            rows = conn.execute(
                """
                SELECT id, kind, title, member_id, day, done, note, created_at, updated_at
                FROM chore_entries
                ORDER BY done ASC, day ASC, id DESC
                """
            ).fetchall()
            entries = [chore_row(row, members) for row in rows]
            return {
                "entries": entries,
                "summary": chore_summary(entries),
                "kinds": CHORE_KINDS,
                "members": list(members.values()),
            }
        finally:
            conn.close()


def save_chore(payload):
    with _lock:
        conn = connect()
        try:
            members = load_family_map(conn)
            kind, title, member_id, day, note, done = parse_chore_fields(payload, members)
            now = int(now_utc().timestamp())
            cursor = conn.execute(
                """
                INSERT INTO chore_entries(kind, title, member_id, day, done, note, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (kind, title, member_id, day, done, note, now, now),
            )
            conn.commit()
            row = conn.execute(
                "SELECT id, kind, title, member_id, day, done, note, created_at, updated_at FROM chore_entries WHERE id = ?",
                (cursor.lastrowid,),
            ).fetchone()
            return chore_row(row, members)
        finally:
            conn.close()


def update_chore(payload):
    try:
        entry_id = int(payload.get("id"))
    except (TypeError, ValueError):
        raise ValueError("invalid id")
    with _lock:
        conn = connect()
        try:
            members = load_family_map(conn)
            kind, title, member_id, day, note, done = parse_chore_fields(payload, members)
            now = int(now_utc().timestamp())
            cursor = conn.execute(
                """
                UPDATE chore_entries
                SET kind = ?, title = ?, member_id = ?, day = ?, done = ?, note = ?, updated_at = ?
                WHERE id = ?
                """,
                (kind, title, member_id, day, done, note, now, entry_id),
            )
            conn.commit()
            if cursor.rowcount <= 0:
                return None
            row = conn.execute(
                "SELECT id, kind, title, member_id, day, done, note, created_at, updated_at FROM chore_entries WHERE id = ?",
                (entry_id,),
            ).fetchone()
            return chore_row(row, members)
        finally:
            conn.close()


def delete_chore(entry_id):
    with _lock:
        conn = connect()
        try:
            cursor = conn.execute("DELETE FROM chore_entries WHERE id = ?", (entry_id,))
            conn.commit()
            return cursor.rowcount > 0
        finally:
            conn.close()


def delete_diary(entry_id):
    with _lock:
        conn = connect()
        try:
            row = conn.execute(
                "SELECT images FROM diary_entries WHERE id = ?",
                (entry_id,),
            ).fetchone()
            if row is None:
                return False
            try:
                names = json.loads(row["images"] or "[]")
            except (ValueError, TypeError):
                names = []
            conn.execute("DELETE FROM diary_entries WHERE id = ?", (entry_id,))
            conn.commit()
        finally:
            conn.close()
    remove_diary_images(names)
    return True


def reverse_geocode(lat, lon):
    url = (
        "https://api.bigdatacloud.net/data/reverse-geocode-client?"
        + urlencode(
            {
                "latitude": f"{lat:.5f}",
                "longitude": f"{lon:.5f}",
                "localityLanguage": "zh",
            }
        )
    )
    payload = fetch_json(url)
    city = (
        payload.get("city")
        or payload.get("locality")
        or payload.get("principalSubdivision")
        or ""
    )
    admin = payload.get("principalSubdivision") or ""
    country = payload.get("countryName") or ""
    return {"city": city, "admin": admin, "country": country}


def load_schedules():
    with _lock:
        conn = connect()
        try:
            rows = conn.execute(
                """
                SELECT id, date, time, type, title, message, duration, repeats, done
                FROM schedules
                ORDER BY date, time, id
                """
            ).fetchall()
            return {
                "schedules": [
                    {
                        "id": row["id"],
                        "date": row["date"],
                        "time": row["time"],
                        "type": row["type"],
                        "title": row["title"],
                        "message": row["message"],
                        "duration": clamp_int(row["duration"], 1, 120, 3),
                        "repeats": clamp_int(row["repeats"], 1, 30, 3),
                        "done": bool(row["done"]),
                    }
                    for row in rows
                ]
            }
        finally:
            conn.close()


def save_schedules(payload):
    items = payload.get("schedules") if isinstance(payload, dict) else payload
    if not isinstance(items, list):
        items = []
    cleaned = []
    seen = set()
    for item in items:
        if not isinstance(item, dict):
            continue
        item_id = str(item.get("id") or "").strip()
        date = str(item.get("date") or "").strip()
        time_text = str(item.get("time") or "").strip()
        kind = str(item.get("type") or "").strip()
        title = str(item.get("title") or "").strip()
        message = str(item.get("message") or "").strip()
        if not item_id or item_id in seen:
            continue
        if kind not in {"alarm", "broadcast"}:
            continue
        if len(date) != 10 or date[4] != "-" or date[7] != "-":
            continue
        if len(time_text) != 5 or time_text[2] != ":":
            continue
        if not title:
            continue
        duration = clamp_int(item.get("duration"), 1, 120, 3)
        repeats = clamp_int(item.get("repeats"), 1, 30, 3)
        done = 1 if item.get("done") else 0
        seen.add(item_id)
        cleaned.append((item_id, date, time_text, kind, title, message, duration, repeats, done))
    with _lock:
        conn = connect()
        try:
            conn.execute("DELETE FROM schedules")
            conn.executemany(
                """
                INSERT INTO schedules(id, date, time, type, title, message, duration, repeats, done)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                cleaned,
            )
            conn.commit()
        finally:
            conn.close()
    return load_schedules()


def icon_sources(host: str):
    sources = []
    sources.extend(ICON_DIRECT.get(host) or [])
    if host == "office.com":
        sources.append(
            "https://res.cdn.office.net/files/fabric-cdn-prod_20230815.002/assets/brand-icons/product/png/office_32x1.png"
        )
        sources.append("https://www.microsoft.com/favicon.ico")
    sources.append(f"https://{host}/favicon.ico")
    if not host.startswith("www."):
        sources.append(f"https://www.{host}/favicon.ico")
    sources.append(f"https://favicon.yandex.net/favicon/v2/{host}?size=32")
    sources.append(f"https://icons.duckduckgo.com/ip3/{host}.ico")
    sources.append(f"https://www.google.com/s2/favicons?sz=64&domain={host}")
    sources.append(f"https://www.google.com/s2/favicons?domain={host}")
    return sources


def fetch_json(url: str):
    req = Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    with urlopen(req, timeout=8) as resp:
        return json.loads(resp.read().decode("utf-8"))


def clean_lyrics_text(text: str):
    value = str(text or "").replace("\r\n", "\n").replace("\r", "\n")
    value = re.sub(r"\[(\d{1,2}:\d{2}(?:\.\d{1,3})?)\]", "", value)
    value = re.sub(r"\n{3,}", "\n\n", value)
    return value.strip()


def looks_like_lyrics(text: str):
    value = clean_lyrics_text(text)
    if len(value) < 16:
        return False
    lines = [line.strip() for line in value.split("\n") if line.strip()]
    if len(lines) < 2:
        return False
    return True


def search_lyrics_lrclib(title: str, artist: str):
    query = {
        "track_name": title,
        "limit": 8,
    }
    if artist:
        query["artist_name"] = artist
    payload = fetch_json("https://lrclib.net/api/search?" + urlencode(query))
    if not isinstance(payload, list):
        return ""
    best = ""
    for item in payload:
        if not isinstance(item, dict):
            continue
        text = clean_lyrics_text(item.get("plainLyrics") or item.get("syncedLyrics") or "")
        if looks_like_lyrics(text) and len(text) > len(best):
            best = text
    return best


def search_lyrics_netease(title: str, artist: str):
    keyword = " ".join(part for part in (title, artist) if part).strip()
    if not keyword:
        return ""
    search = fetch_json(
        "https://music.163.com/api/search/get/web?"
        + urlencode({"s": keyword, "type": 1, "offset": 0, "limit": 5, "total": "true"})
    )
    songs = (((search.get("result") or {}).get("songs")) or [])
    if not isinstance(songs, list):
        return ""
    for song in songs[:5]:
        song_id = song.get("id")
        if not song_id:
            continue
        lyric = fetch_json(
            "https://music.163.com/api/song/lyric?"
            + urlencode({"id": song_id, "lv": 1, "kv": 1, "tv": -1})
        )
        text = clean_lyrics_text(((lyric.get("lrc") or {}).get("lyric")) or "")
        if looks_like_lyrics(text):
            return text
    return ""


def search_lyrics_online(title: str, artist: str):
    title = str(title or "").strip()
    artist = str(artist or "").strip()
    if not title:
        return ""
    errors = []
    for finder in (search_lyrics_lrclib, search_lyrics_netease):
        try:
            text = finder(title, artist)
            if looks_like_lyrics(text):
                return text
        except (HTTPError, URLError, TimeoutError, ValueError, OSError, json.JSONDecodeError) as error:
            errors.append(str(error))
    return ""


def fetch_bytes(url: str):
    req = Request(url, headers={"User-Agent": USER_AGENT, "Accept": "image/png,image/*,*/*"})
    with urlopen(req, timeout=3) as resp:
        mime = (resp.headers.get_content_type() or "").lower()
        data = resp.read(65536)
        return mime, data


def looks_like_image(mime: str, data: bytes):
    if not data or len(data) < 20:
        return False
    head = data.lstrip()[:16].lower()
    if head.startswith(b"<!doctype") or head.startswith(b"<html") or mime.startswith("text/"):
        return False
    if data.startswith(b"RIFF") and data[8:12] == b"WEBP":
        return True
    if data[:4] in {b"\x89PNG", b"\x00\x00\x01\x00", b"GIF8"} or data[:2] in {b"\xff\xd8", b"BM"}:
        return True
    if mime.startswith("image/") or mime in {"application/octet-stream", "application/x-icon"}:
        return True
    return False


def normalize_icon(mime: str, data: bytes):
    if data.startswith(b"\x89PNG"):
        return "image/png", data
    if data.startswith(b"\xff\xd8"):
        return "image/jpeg", data
    if data.startswith(b"GIF8"):
        return "image/gif", data
    if data.startswith(b"RIFF") and data[8:12] == b"WEBP":
        return "image/webp", data
    if mime.startswith("image/"):
        return mime, data
    return "image/x-icon", data


def fetch_icon(host: str):
    host = canonical_icon_host(host)
    for url in dict.fromkeys(icon_sources(host)):
        try:
            mime, data = fetch_bytes(url)
        except (HTTPError, URLError, TimeoutError, ValueError, OSError):
            continue
        if looks_like_image(mime, data):
            return normalize_icon(mime, data)
    return None


def get_cached(host: str):
    host = canonical_icon_host(host)
    cached = _icon_mem.get(host)
    if cached:
        return cached
    with _lock:
        cached = _icon_mem.get(host)
        if cached:
            return cached
        conn = connect()
        try:
            row = conn.execute(
                "SELECT mime, data FROM favicons WHERE host = ?",
                (host,),
            ).fetchone()
            if not row:
                return None
            pair = (row["mime"], row["data"])
            _icon_mem[host] = pair
            return pair
        finally:
            conn.close()


def save_cached(host: str, mime: str, data: bytes):
    host = canonical_icon_host(host)
    _icon_mem[host] = (mime, data)
    with _lock:
        conn = connect()
        try:
            conn.execute(
                """
                INSERT INTO favicons(host, mime, data, updated_at)
                VALUES (?, ?, ?, strftime('%s','now'))
                ON CONFLICT(host) DO UPDATE SET
                    mime = excluded.mime,
                    data = excluded.data,
                    updated_at = excluded.updated_at
                """,
                (host, mime, data),
            )
            conn.commit()
        finally:
            conn.close()


def migrate_old_icon_db():
    old = ROOT / "icons.sqlite"
    if not old.exists() or old.resolve() == DB_PATH.resolve():
        return
    with _lock:
        dest = connect()
        src = sqlite3.connect(old)
        try:
            src_tables = {
                row[0]
                for row in src.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
            }
            if "favicons" not in src_tables:
                return
            if dest.execute("SELECT COUNT(*) FROM favicons").fetchone()[0] > 0:
                return
            for host, mime, data in src.execute("SELECT host, mime, data FROM favicons"):
                dest.execute(
                    "INSERT OR IGNORE INTO favicons(host, mime, data) VALUES (?, ?, ?)",
                    (host, mime, data),
                )
            dest.commit()
            for host, mime, data in dest.execute("SELECT host, mime, data FROM favicons"):
                _icon_mem[(host or "").lower()] = (mime, data)
        finally:
            src.close()
            dest.close()


def collect_hosts(state):
    hosts = []
    seen = set()
    for group in (state.get("bookmarks") or {}, state.get("trash") or {}):
        if not isinstance(group, dict):
            continue
        for items in group.values():
            if not isinstance(items, list):
                continue
            for item in items:
                if not isinstance(item, dict):
                    continue
                host = canonical_icon_host(hostname_of(str(item.get("url") or "")))
                if host and host not in seen:
                    seen.add(host)
                    hosts.append(host)
    return hosts


def ensure_icon(host: str):
    host = canonical_icon_host(host)
    cached = get_cached(host)
    if cached:
        return cached
    with _fetch_lock:
        cached = get_cached(host)
        if cached:
            return cached
        event = _fetch_events.get(host)
        owner = event is None
        if owner:
            event = threading.Event()
            _fetch_events[host] = event
    if owner:
        try:
            fetched = fetch_icon(host)
            if fetched:
                save_cached(host, fetched[0], fetched[1])
        finally:
            event.set()
            with _fetch_lock:
                _fetch_events.pop(host, None)
    else:
        event.wait(1.5)
    return get_cached(host)


def prefetch_icons(hosts):
    for host in hosts:
        ensure_icon(host)


def warmup_icons():
    hosts = collect_hosts(load_state())
    if "office.com" not in hosts:
        hosts.append("office.com")
    threading.Thread(target=prefetch_icons, args=(hosts,), daemon=True).start()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))

    def handle_one_request(self):
        try:
            super().handle_one_request()
        except (ConnectionResetError, BrokenPipeError, TimeoutError, OSError):
            pass

    def end_headers(self):
        path = urlparse(self.path).path.lower()
        if path.endswith((".html", ".js", ".css")) or path in {"", "/"}:
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/favicon":
            self.handle_favicon(parsed)
            return
        if parsed.path == "/api/data":
            self.json_response(200, load_state())
            return
        if parsed.path == "/api/weather":
            self.handle_weather(parsed)
            return
        if parsed.path == "/api/weather/search":
            self.handle_weather_search(parsed)
            return
        if parsed.path == "/api/schedules":
            self.json_response(200, load_schedules())
            return
        if parsed.path == "/api/usage":
            self.handle_usage_get(parsed)
            return
        if parsed.path == "/api/checkin":
            self.json_response(200, load_checkins())
            return
        if parsed.path == "/api/diary":
            self.json_response(200, load_diary())
            return
        if parsed.path == "/api/ledger":
            self.handle_ledger_get(parsed)
            return
        if parsed.path == "/api/assets":
            self.json_response(200, load_assets())
            return
        if parsed.path == "/api/family":
            self.json_response(200, load_family())
            return
        if parsed.path == "/api/relatives":
            self.json_response(200, load_relatives())
            return
        if parsed.path == "/api/chores":
            self.json_response(200, load_chores())
            return
        if parsed.path == "/api/geo/reverse":
            qs = parse_qs(parsed.query)
            try:
                lat = float((qs.get("lat") or [""])[0])
                lon = float((qs.get("lon") or [""])[0])
            except (TypeError, ValueError):
                self.json_response(400, {"error": "invalid location"})
                return
            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                self.json_response(400, {"error": "invalid location"})
                return
            try:
                self.json_response(200, reverse_geocode(lat, lon))
            except (HTTPError, URLError, TimeoutError, ValueError, OSError, json.JSONDecodeError):
                self.json_response(502, {"error": "reverse geocode failed"})
            return
        if parsed.path == "/api/lyrics/search":
            qs = parse_qs(parsed.query)
            title = unquote((qs.get("title") or [""])[0]).strip()
            artist = unquote((qs.get("artist") or [""])[0]).strip()
            if not title:
                self.json_response(400, {"error": "missing title"})
                return
            try:
                lyrics = search_lyrics_online(title, artist)
            except (HTTPError, URLError, TimeoutError, ValueError, OSError, json.JSONDecodeError):
                self.json_response(502, {"error": "lyrics search failed"})
                return
            self.json_response(200, {"lyrics": lyrics})
            return
        super().do_GET()

    def do_HEAD(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/favicon":
            self.handle_favicon(parsed, body=False)
            return
        super().do_HEAD()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/checkin":
            payload = {}
            try:
                length = int(self.headers.get("Content-Length") or 0)
                if length:
                    raw = self.rfile.read(length)
                    payload = json.loads(raw.decode("utf-8") or "{}")
                if not isinstance(payload, dict):
                    raise ValueError("invalid payload")
            except (ValueError, json.JSONDecodeError, UnicodeDecodeError, OSError):
                self.json_response(400, {"error": "invalid payload"})
                return
            requested = parse_day(payload.get("day"))
            if requested and requested != today_local():
                self.json_response(400, {"error": "only today can check in"})
                return
            self.json_response(200, save_checkin())
            return
        if parsed.path == "/api/diary":
            try:
                length = int(self.headers.get("Content-Length") or 0)
                if length > 60 * 1024 * 1024:
                    raise ValueError("payload too large")
                raw = self.rfile.read(length) if length else b"{}"
                payload = json.loads(raw.decode("utf-8") or "{}")
                if not isinstance(payload, dict):
                    raise ValueError("invalid payload")
                result = save_diary(payload)
            except (ValueError, json.JSONDecodeError, UnicodeDecodeError, OSError):
                self.json_response(400, {"error": "invalid payload"})
                return
            self.json_response(200, result)
            return
        if parsed.path == "/api/ledger":
            try:
                length = int(self.headers.get("Content-Length") or 0)
                raw = self.rfile.read(length) if length else b"{}"
                payload = json.loads(raw.decode("utf-8") or "{}")
                if not isinstance(payload, dict):
                    raise ValueError("invalid payload")
                result = save_ledger(payload)
            except (ValueError, json.JSONDecodeError, UnicodeDecodeError, OSError):
                self.json_response(400, {"error": "invalid payload"})
                return
            self.json_response(200, result)
            return
        if parsed.path == "/api/assets":
            try:
                length = int(self.headers.get("Content-Length") or 0)
                raw = self.rfile.read(length) if length else b"{}"
                payload = json.loads(raw.decode("utf-8") or "{}")
                if not isinstance(payload, dict):
                    raise ValueError("invalid payload")
                result = save_asset(payload)
            except (ValueError, json.JSONDecodeError, UnicodeDecodeError, OSError):
                self.json_response(400, {"error": "invalid payload"})
                return
            self.json_response(200, result)
            return
        if parsed.path == "/api/family":
            try:
                length = int(self.headers.get("Content-Length") or 0)
                raw = self.rfile.read(length) if length else b"{}"
                payload = json.loads(raw.decode("utf-8") or "{}")
                if not isinstance(payload, dict):
                    raise ValueError("invalid payload")
                result = save_family(payload)
            except (ValueError, json.JSONDecodeError, UnicodeDecodeError, OSError):
                self.json_response(400, {"error": "invalid payload"})
                return
            self.json_response(200, result)
            return
        if parsed.path == "/api/relatives":
            try:
                length = int(self.headers.get("Content-Length") or 0)
                raw = self.rfile.read(length) if length else b"{}"
                payload = json.loads(raw.decode("utf-8") or "{}")
                if not isinstance(payload, dict):
                    raise ValueError("invalid payload")
                result = save_relative(payload)
            except (ValueError, json.JSONDecodeError, UnicodeDecodeError, OSError):
                self.json_response(400, {"error": "invalid payload"})
                return
            self.json_response(200, result)
            return
        if parsed.path == "/api/chores":
            try:
                length = int(self.headers.get("Content-Length") or 0)
                raw = self.rfile.read(length) if length else b"{}"
                payload = json.loads(raw.decode("utf-8") or "{}")
                if not isinstance(payload, dict):
                    raise ValueError("invalid payload")
                result = save_chore(payload)
            except (ValueError, json.JSONDecodeError, UnicodeDecodeError, OSError):
                self.json_response(400, {"error": "invalid payload"})
                return
            self.json_response(200, result)
            return
        if parsed.path == "/api/ledger/dict":
            try:
                length = int(self.headers.get("Content-Length") or 0)
                raw = self.rfile.read(length) if length else b"{}"
                payload = json.loads(raw.decode("utf-8") or "{}")
                if not isinstance(payload, dict):
                    raise ValueError("invalid payload")
                result = add_ledger_dict(payload)
            except (ValueError, json.JSONDecodeError, UnicodeDecodeError, OSError):
                self.json_response(400, {"error": "invalid payload"})
                return
            self.json_response(200, result)
            return
        if parsed.path != "/api/usage":
            self.send_error(404, "not found")
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(length) if length else b"{}"
            payload = json.loads(raw.decode("utf-8") or "{}")
            if not isinstance(payload, dict):
                raise ValueError("invalid payload")
            result = increment_usage(payload)
        except (ValueError, json.JSONDecodeError, UnicodeDecodeError):
            self.json_response(400, {"error": "invalid payload"})
            return
        self.json_response(200, result)

    def do_PUT(self):
        parsed = urlparse(self.path)
        if parsed.path not in {"/api/data", "/api/schedules", "/api/ledger", "/api/assets", "/api/family", "/api/relatives", "/api/chores"}:
            self.send_error(404, "not found")
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(length) if length else b"{}"
            payload = json.loads(raw.decode("utf-8") or "{}")
            if not isinstance(payload, dict):
                raise ValueError("invalid payload")
        except (ValueError, json.JSONDecodeError, UnicodeDecodeError):
            self.json_response(400, {"error": "invalid json"})
            return
        if parsed.path == "/api/ledger":
            try:
                result = update_ledger(payload)
            except ValueError:
                self.json_response(400, {"error": "invalid payload"})
                return
            if result is None:
                self.json_response(404, {"error": "not found"})
                return
            self.json_response(200, result)
            return
        if parsed.path == "/api/assets":
            try:
                result = update_asset(payload)
            except ValueError:
                self.json_response(400, {"error": "invalid payload"})
                return
            if result is None:
                self.json_response(404, {"error": "not found"})
                return
            self.json_response(200, result)
            return
        if parsed.path == "/api/family":
            try:
                result = update_family(payload)
            except ValueError:
                self.json_response(400, {"error": "invalid payload"})
                return
            if result is None:
                self.json_response(404, {"error": "not found"})
                return
            self.json_response(200, result)
            return
        if parsed.path == "/api/relatives":
            try:
                result = update_relative(payload)
            except ValueError:
                self.json_response(400, {"error": "invalid payload"})
                return
            if result is None:
                self.json_response(404, {"error": "not found"})
                return
            self.json_response(200, result)
            return
        if parsed.path == "/api/chores":
            try:
                result = update_chore(payload)
            except ValueError:
                self.json_response(400, {"error": "invalid payload"})
                return
            if result is None:
                self.json_response(404, {"error": "not found"})
                return
            self.json_response(200, result)
            return
        if parsed.path == "/api/schedules":
            self.json_response(200, save_schedules(payload))
            return
        state = save_state(payload)
        threading.Thread(
            target=prefetch_icons,
            args=(collect_hosts(state),),
            daemon=True,
        ).start()
        self.json_response(200, state)

    def do_DELETE(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/ledger":
            try:
                entry_id = int((parse_qs(parsed.query).get("id") or [""])[0])
            except (TypeError, ValueError):
                self.json_response(400, {"error": "invalid id"})
                return
            if not delete_ledger(entry_id):
                self.json_response(404, {"error": "not found"})
                return
            self.json_response(200, {"ok": True, "id": entry_id})
            return
        if parsed.path == "/api/assets":
            try:
                entry_id = int((parse_qs(parsed.query).get("id") or [""])[0])
            except (TypeError, ValueError):
                self.json_response(400, {"error": "invalid id"})
                return
            if not delete_asset(entry_id):
                self.json_response(404, {"error": "not found"})
                return
            self.json_response(200, {"ok": True, "id": entry_id})
            return
        if parsed.path == "/api/family":
            try:
                entry_id = int((parse_qs(parsed.query).get("id") or [""])[0])
            except (TypeError, ValueError):
                self.json_response(400, {"error": "invalid id"})
                return
            if not delete_family(entry_id):
                self.json_response(404, {"error": "not found"})
                return
            self.json_response(200, {"ok": True, "id": entry_id})
            return
        if parsed.path == "/api/relatives":
            try:
                entry_id = int((parse_qs(parsed.query).get("id") or [""])[0])
            except (TypeError, ValueError):
                self.json_response(400, {"error": "invalid id"})
                return
            if not delete_relative(entry_id):
                self.json_response(404, {"error": "not found"})
                return
            self.json_response(200, {"ok": True, "id": entry_id})
            return
        if parsed.path == "/api/chores":
            try:
                entry_id = int((parse_qs(parsed.query).get("id") or [""])[0])
            except (TypeError, ValueError):
                self.json_response(400, {"error": "invalid id"})
                return
            if not delete_chore(entry_id):
                self.json_response(404, {"error": "not found"})
                return
            self.json_response(200, {"ok": True, "id": entry_id})
            return
        if parsed.path != "/api/diary":
            self.send_error(404, "not found")
            return
        try:
            entry_id = int((parse_qs(parsed.query).get("id") or [""])[0])
        except (TypeError, ValueError):
            self.json_response(400, {"error": "invalid id"})
            return
        if not delete_diary(entry_id):
            self.json_response(404, {"error": "not found"})
            return
        self.json_response(200, {"ok": True, "id": entry_id})

    def handle_favicon(self, parsed, body=True):
        try:
            host = (parse_qs(parsed.query).get("host") or [""])[0].strip().lower()
            host = unquote(host).split("/")[0].split(":")[0]
            if not host or "." not in host or any(ch in host for ch in " \t\r\n"):
                self.send_error(400, "invalid host")
                return
            cached = get_cached(host)
            hit = bool(cached)
            if not cached:
                threading.Thread(target=ensure_icon, args=(host,), daemon=True).start()
                self.send_error(404, "favicon not found")
                return
            mime, data = cached
            self.respond_icon(mime, data, cached=hit, body=body)
        except Exception:
            try:
                self.send_error(404, "favicon not found")
            except Exception:
                pass

    def respond_icon(self, mime, data, cached, body=True):
        self.send_response(200)
        self.send_header("Content-Type", mime or "image/x-icon")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "public, max-age=31536000, immutable")
        self.send_header("X-Icon-Cache", "hit" if cached else "miss")
        self.end_headers()
        if body:
            self.wfile.write(data)

    def handle_weather_search(self, parsed):
        query = (parse_qs(parsed.query).get("q") or [""])[0].strip()
        query = unquote(query)
        if len(query) < 1:
            self.json_response(200, {"cities": []})
            return
        try:
            url = (
                "https://geocoding-api.open-meteo.com/v1/search?"
                + urlencode({"name": query, "count": 8, "language": "zh", "format": "json"})
            )
            payload = fetch_json(url)
        except (HTTPError, URLError, TimeoutError, ValueError, OSError, json.JSONDecodeError):
            self.json_response(502, {"error": "city search failed"})
            return
        cities = []
        for item in payload.get("results") or []:
            cities.append(
                {
                    "name": item.get("name") or query,
                    "admin": item.get("admin1") or "",
                    "country": item.get("country") or "",
                    "lat": item.get("latitude"),
                    "lon": item.get("longitude"),
                }
            )
            if item.get("latitude") is None or item.get("longitude") is None:
                cities.pop()
        self.json_response(200, {"cities": cities})

    def handle_weather(self, parsed):
        qs = parse_qs(parsed.query)
        try:
            lat = float((qs.get("lat") or [""])[0])
            lon = float((qs.get("lon") or [""])[0])
        except (TypeError, ValueError):
            self.json_response(400, {"error": "invalid location"})
            return
        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            self.json_response(400, {"error": "invalid location"})
            return
        try:
            url = (
                "https://api.open-meteo.com/v1/forecast?"
                + urlencode(
                    {
                        "latitude": f"{lat:.4f}",
                        "longitude": f"{lon:.4f}",
                        "current": "temperature_2m,weather_code",
                        "daily": "weather_code,temperature_2m_max,temperature_2m_min",
                        "forecast_days": 7,
                        "timezone": "auto",
                    }
                )
            )
            payload = fetch_json(url)
        except (HTTPError, URLError, TimeoutError, ValueError, OSError, json.JSONDecodeError):
            self.json_response(502, {"error": "weather failed"})
            return
        current = payload.get("current") or {}
        daily = payload.get("daily") or {}
        days = []
        dates = daily.get("time") or []
        codes = daily.get("weather_code") or []
        highs = daily.get("temperature_2m_max") or []
        lows = daily.get("temperature_2m_min") or []
        for index, date in enumerate(dates[:7]):
            days.append(
                {
                    "date": date,
                    "code": codes[index] if index < len(codes) else 0,
                    "high": highs[index] if index < len(highs) else None,
                    "low": lows[index] if index < len(lows) else None,
                }
            )
        self.json_response(
            200,
            {
                "current": {
                    "temp": current.get("temperature_2m"),
                    "code": current.get("weather_code"),
                },
                "days": days,
            },
        )

    def parse_range_query(self, qs):
        from_day = parse_day((qs.get("from") or [""])[0])
        to_day = parse_day((qs.get("to") or [""])[0])
        if not from_day or not to_day:
            return None
        if from_day > to_day:
            return None
        start = datetime.strptime(from_day, "%Y-%m-%d").date()
        end = datetime.strptime(to_day, "%Y-%m-%d").date()
        if (end - start).days > 366:
            return None
        return from_day, to_day

    def handle_ledger_get(self, parsed):
        qs = parse_qs(parsed.query)
        ranged = self.parse_range_query(qs)
        if ranged:
            from_day, to_day = ranged
            self.json_response(200, load_ledger(from_day=from_day, to_day=to_day, include_entries=False))
            return
        if (qs.get("from") or qs.get("to")) and not ranged:
            self.json_response(400, {"error": "invalid date"})
            return
        month = (qs.get("month") or [""])[0]
        self.json_response(200, load_ledger(month))

    def handle_usage_get(self, parsed):
        qs = parse_qs(parsed.query)
        ranged = self.parse_range_query(qs)
        if not ranged:
            self.json_response(400, {"error": "invalid date"})
            return
        from_day, to_day = ranged
        self.json_response(200, load_usage(from_day, to_day))

    def json_response(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


class _Tee:
    def __init__(self, *streams):
        self.streams = streams

    def write(self, data):
        for stream in self.streams:
            try:
                stream.write(data)
                stream.flush()
            except Exception:
                pass
        return len(data)

    def flush(self):
        for stream in self.streams:
            try:
                stream.flush()
            except Exception:
                pass


def attach_start_log():
    log_path = ROOT / "start.log"
    log_file = open(log_path, "a", encoding="utf-8", errors="replace")
    sys.stdout = _Tee(sys.stdout, log_file)
    sys.stderr = _Tee(sys.stderr, log_file)
    print(f"server.py start python={sys.executable} version={sys.version}", flush=True)


def main():
    connect().close()
    migrate_old_icon_db()
    migrate_usage_keys()
    load_state()
    warmup_icons()
    try:
        server = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    except OSError as error:
        print(f"无法监听端口 {PORT}: {error}", file=sys.stderr, flush=True)
        print("请关闭占用该端口的程序，或修改 server.py 里的 PORT。", file=sys.stderr, flush=True)
        raise
    print(f"Serving on http://127.0.0.1:{PORT}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    try:
        attach_start_log()
        main()
    except Exception:
        import traceback
        traceback.print_exc()
        sys.exit(1)
