from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import sqlite3
import uuid
import os

ROOT = Path(__file__).resolve().parent
DB = ROOT / "data" / "maze.db"
DB.parent.mkdir(exist_ok=True)

def connect():
    db = sqlite3.connect(DB)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db

with connect() as db:
    db.executescript((ROOT / "db" / "schema.sql").read_text(encoding="utf-8"))

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def reply(self, status, value):
        body = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/players":
            with connect() as db:
                players = [dict(id=r["id"], name=r["name"], results={})
                           for r in db.execute("SELECT id,name FROM players ORDER BY created_at,id")]
                by_id = {p["id"]: p for p in players}
                for r in db.execute("SELECT player_id,level,score FROM level_results"):
                    by_id[r["player_id"]]["results"][r["level"]] = r["score"]
            return self.reply(200, players)
        if self.path.split("?")[0] == "/":
            self.path = "/index.html"
        if self.path.split("?")[0] not in ("/index.html", "/intro.html", "/profiles.html", "/levels.html", "/play.html", "/results.html", "/settings.html", "/about.html") and not self.path.startswith(("/assets/", "/css/", "/js/")):
            return self.send_error(404)
        return super().do_GET()

    def translate_path(self, path):
        target = Path(super().translate_path(path)).resolve()
        if target.parent == ROOT and target.suffix == ".html":
            return str(target)
        if any(target.is_relative_to(ROOT / folder) for folder in ("assets", "css", "js")):
            return str(target)
        return str(ROOT / "__not_found__")

    def do_POST(self):
        if self.headers.get("Origin") not in (None, "http://127.0.0.1:8000"):
            return self.reply(403, {"error": "Недопустимый источник"})
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 8192:
                raise ValueError("Некорректный запрос")
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                raise ValueError("Некорректный запрос")
            with connect() as db:
                db.execute("BEGIN IMMEDIATE")
                if self.path == "/api/players":
                    name = data.get("name", "")
                    if not isinstance(name, str) or not 1 <= len(name.strip()) <= 40:
                        raise ValueError("Введите имя от 1 до 40 символов")
                    name = name.strip()
                    player = dict(id=uuid.uuid4().hex, name=name, results={})
                    db.execute("INSERT INTO players(id,name,name_key) VALUES(?,?,?)",
                               (player["id"], name, name.casefold()))
                    result = player
                elif self.path in ("/api/complete", "/api/reset"):
                    pid = data.get("id")
                    if not isinstance(pid, str) or not db.execute("SELECT 1 FROM players WHERE id=?", (pid,)).fetchone():
                        raise ValueError("Профиль не найден")
                    if self.path == "/api/reset":
                        db.execute("DELETE FROM level_results WHERE player_id=?", (pid,))
                    else:
                        level, score = data.get("level"), data.get("score")
                        if type(level) is not int or type(score) is not int or not 1 <= level <= 5 or not 0 <= score <= 10000:
                            raise ValueError("Некорректный результат")
                        if level > 1 and not db.execute("SELECT 1 FROM level_results WHERE player_id=? AND level=?", (pid, level-1)).fetchone():
                            raise ValueError("Уровень заблокирован")
                        db.execute("""INSERT INTO level_results(player_id,level,score) VALUES(?,?,?)
                            ON CONFLICT(player_id,level) DO UPDATE SET score=MAX(score,excluded.score)""", (pid,level,score))
                    result = {"ok": True}
                else:
                    return self.reply(404, {"error": "Не найдено"})
            return self.reply(200, result)
        except sqlite3.IntegrityError:
            return self.reply(409, {"error": "Имя уже зарегистрировано"})
        except (ValueError, TypeError) as e:
            return self.reply(400, {"error": str(e)})
        except sqlite3.Error:
            return self.reply(500, {"error": "Ошибка базы данных"})

if __name__ == "__main__":
    print("Игра: http://127.0.0.1:8000")
    ThreadingHTTPServer(("127.0.0.1", 8000), Handler).serve_forever()
