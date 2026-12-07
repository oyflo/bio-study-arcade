#!/usr/bin/env python3
"""Gene Games LAN server: serves the app and runs Head-to-Head rooms.

Run on one computer:   python3 server.py          (or: python3 server.py 8000)
Everyone on the same Wi-Fi opens the "Others join at" address it prints.
Standard library only. Stop it with Ctrl+C.
"""
import json
import os
import random
import re
import socket
import sys
import threading
import time
import traceback
import unicodedata
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
LOCK = threading.Lock()
ROOMS = {}
REVEAL_SECS = 5          # how long the answer stays up between questions
ACTIVE_SECS = 8          # a player not seen for this long stops holding up the round
HOST_AWAY_SECS = 20      # a host not seen for this long hands the host role to someone present
GHOST_SECS = 300         # when a room is full, players not seen for this long make room
MAX_PLAYERS = 30
ROOM_TTL = 3 * 3600      # rooms idle this long are deleted
CODE_LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ"   # no I, L, O (look like 1 and 0)
MAX_BODY = 64 * 1024
GAMES = ("quiz", "dive", "race")
SECS_OPTIONS = {"quiz": (10, 15, 20, 30), "dive": (30, 45, 60, 90), "race": (30, 45, 60, 90)}  # race ignores secs
SECS_DEFAULT = {"quiz": 15, "dive": 60, "race": 60}
DIVE_BASE = {1: 300, 2: 200, 3: 100}   # points for solving by recall / letter lab / picking
# Summit Race (game "race", PROTOCOL.md v2 + v3): Gene Dive per question, but every solve climbs.
RACE_CLIMB = {1: 300, 2: 200, 3: 100}  # ft for recall / letter lab / correct pick; golden question x2
PEAKS = (1000, 1500, 2500, 10000)      # 10000 = the long "Space race"
STAGE_STARTS = {10000: (0, 2500, 4000, 6000, 8000)}   # ft where a miss lands, by peak; any other peak: only 0
PEAK_DEFAULT = 1500
REVIEW_GAP = 4           # a miss or pick-only answer comes back this many questions later (as in Gene Dive)
TYPING_SECS = 1.5        # "typing" shows this long after the last typing ping
TILE_COLOURS = ("hit", "near", "miss")
WORD_RE = re.compile(r"[A-Z]{3,11}")
KEYWORD_MAX = 600        # one keyword group ("a|b|c"), dive questions
REJECT_MAX = 1200        # reject regex source, dive questions


def lan_ip():
    """Best guess at this computer's address on the local network (sends nothing)."""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


_lan_cache = {"t": 0.0, "url": ""}


def lan_url():
    """This computer's join address, rechecked every 5 s so switching Wi-Fi/hotspot is picked up."""
    now = time.time()
    if now - _lan_cache["t"] > 5:
        _lan_cache["url"] = f"http://{lan_ip()}:{PORT}/"
        _lan_cache["t"] = now
    return _lan_cache["url"]


def clean_name(n):
    n = " ".join(str(n or "").split())
    # drop control characters and bidi overrides (they can scramble the scoreboard)
    n = "".join(c for c in n if unicodedata.category(c) not in ("Cc", "Cs")
                and not ("\u202a" <= c <= "\u202e" or "\u2066" <= c <= "\u2069"))
    n = n.strip()[:16].strip()
    return n or "Player"


def is_int(x):
    """A real JSON integer (bool is an int subclass in Python; reject it)."""
    return isinstance(x, int) and not isinstance(x, bool)


def pick_game(g):
    return g if isinstance(g, str) and g in GAMES else "quiz"


def pick_secs(game, secs):
    return secs if is_int(secs) and secs in SECS_OPTIONS[game] else SECS_DEFAULT[game]


def pick_chapter(ch):
    return ch if is_int(ch) and 0 < ch < 100 else None


def pick_peak(peak):
    return peak if is_int(peak) and peak in PEAKS else PEAK_DEFAULT


def stage_start(peak, alt):
    """Where a complete miss at alt lands: the highest stage start not above it."""
    return max(s for s in STAGE_STARTS.get(peak, (0,)) if s <= alt)


# ---------- Summit Race helpers (all run under LOCK) ----------

def race_state():
    """A player's fresh race state. queue holds {i: deck index, review: bool}; pos indexes the queue."""
    return {"queue": [], "passes": 0, "pos": 0, "alt": 0, "stage": 1, "tiles": [], "tries": 0,
            "typingAt": 0.0, "solved": 0, "misses": 0, "streak": 0, "history": [], "last": None}


def race_fill(r, n, upto):
    """Append whole passes of the shared deck (same order for everyone) until queue[upto] exists."""
    while len(r["queue"]) <= upto:
        r["queue"].extend({"i": i, "review": False} for i in range(n))
        r["passes"] += 1


def race_join(room, p):
    p["race"] = r = race_state()
    race_fill(r, len(room["questions"]), REVIEW_GAP + 1)


def race_typing(r, now):
    return r["stage"] in (1, 2) and now - r["typingAt"] < TYPING_SECS


def race_view(room, pid, now, out):
    """State for game "race" in status "racing" / "done". Never sends anyone's typed text."""
    st = room["status"]
    racing = st == "racing"
    deck = room["questions"]
    winner = room.get("winner")
    players = []
    for p_id, p in room["players"].items():
        r = p.get("race") or race_state()
        last = dict(r["last"]) if r["last"] else None
        if last:
            last["agoMs"] = max(0, int((now - last["at"]) * 1000))
        players.append({
            "name": p["name"],
            "me": p_id == pid,
            "host": p_id == room["host"],
            "away": not is_active(p, now),
            "winner": p_id == winner,
            "alt": r["alt"],
            "score": r["alt"],
            "stage": r["stage"] if racing else None,
            "typing": racing and race_typing(r, now),
            "tiles": r["tiles"] if racing else [],
            "tries": r["tries"] if racing else 0,
            "solved": r["solved"],
            "misses": r["misses"],
            "streak": r["streak"],
            "answers": len(r["history"]),
            "last": last,
        })
    players.sort(key=lambda e: (not e["winner"], -e["alt"], -e["solved"]))
    out["players"] = players
    out["peak"] = room.get("peak", PEAK_DEFAULT)
    out["serverNow"] = now
    me = room["players"][pid]
    r = me.get("race")
    if racing and r is None:          # safety net: anyone in a running race gets a lane
        race_join(room, me)
        r = me["race"]
    if r is None:
        r = race_state()
    if racing:
        race_fill(r, len(deck), r["pos"])
        it = r["queue"][r["pos"]]
        q = deck[it["i"]]
        out["me"] = {
            "pos": r["pos"], "alt": r["alt"], "stage": r["stage"], "tiles": r["tiles"], "tries": r["tries"],
            "streak": r["streak"], "solved": r["solved"], "misses": r["misses"],
            "review": it["review"], "golden": it["i"] == room.get("golden") and not it["review"],
            # no correct index and no answer text while the question is open
            "question": {"qid": q["qid"], "q": q["q"], "choices": q["choices"], "word": q["word"],
                         "clue": q["clue"], "keywords": q["keywords"], "reject": q["reject"]},
        }
    else:
        out["me"] = {"pos": r["pos"], "alt": r["alt"], "stage": None, "streak": r["streak"],
                     "solved": r["solved"], "misses": r["misses"], "question": None}
    h = r["history"][-1] if r["history"] else None
    if h:
        q = deck[h["i"]] if h["i"] < len(deck) else None
        out["lastReveal"] = None if q is None else {
            "qid": q["qid"], "q": q["q"], "a": q["a"], "clue": q["clue"], "word": q["word"],
            "choices": q["choices"], "correctChoice": q["correct"], "choice": h.get("choice"),
            "correct": h["correct"], "step": h["step"], "delta": h["delta"], "alt": h["alt"],
            "golden": h["golden"], "review": h["review"], "requeued": h["requeued"], "n": len(r["history"]),
        }
    else:
        out["lastReveal"] = None
    if st == "done":
        out["winner"] = room.get("winnerName") or ""
        out["winnerMe"] = winner == pid
        out["results"] = [
            {"qid": deck[h["i"]]["qid"], "q": deck[h["i"]]["q"], "a": deck[h["i"]]["a"],
             "correct": h["correct"], "step": h["step"], "delta": h["delta"],
             "golden": h["golden"], "review": h["review"]}
            for h in r["history"] if h["i"] < len(deck)
        ]
    return out


class BadRequest(Exception):
    def __init__(self, code, msg):
        super().__init__(msg)
        self.code = code


def new_code():
    while True:
        c = "".join(random.choice(CODE_LETTERS) for _ in range(4))
        if c not in ROOMS:
            return c


def new_pid():
    return "%016x" % random.getrandbits(64)


def is_active(p, now):
    return now - p["seen"] < ACTIVE_SECS


def pick_host(room, now):
    """Someone who is still here, else anyone."""
    for p_id, p in room["players"].items():
        if is_active(p, now):
            return p_id
    return next(iter(room["players"]))


def tick(room, now):
    """Advance the room's state machine based on the clock."""
    host = room["players"].get(room["host"])
    if host is None or now - host["seen"] >= HOST_AWAY_SECS:
        new = pick_host(room, now)
        if is_active(room["players"][new], now):
            room["host"] = new
    if room["status"] == "question":
        q_end = room["qStart"] + room["secs"]
        active = [p for p in room["players"].values() if is_active(p, now)]
        all_in = active and all(room["qi"] in p["answers"] for p in active)
        if now >= q_end or all_in:
            room["status"] = "reveal"
            room["revealStart"] = now
            for p in room["players"].values():
                if room["qi"] not in p["answers"]:
                    p["streak"] = 0
    if room["status"] == "reveal" and now >= room["revealStart"] + REVEAL_SECS:
        room["qi"] += 1
        if room["qi"] >= len(room["questions"]):
            room["status"] = "done"
        else:
            room["status"] = "question"
            room["qStart"] = now


def view(room, pid, now):
    me = room["players"][pid]
    st = room["status"]
    qi = room["qi"]
    dive = room.get("game") == "dive"
    players = []
    for p_id, p in room["players"].items():
        entry = {
            "name": p["name"],
            "score": p["score"],
            "me": p_id == pid,
            "host": p_id == room["host"],
            "away": not is_active(p, now),
            "answered": qi in p["answers"] if st == "question" else None,
        }
        if dive and st == "question":
            sg = p.get("stage")
            entry["stage"] = sg[1] if sg and sg[0] == qi else None
        if st in ("reveal", "done") and qi < len(room["questions"]):
            a = p["answers"].get(qi)
            if a is None:
                entry["last"] = None
            elif dive:
                entry["last"] = {"correct": a["correct"], "pts": a["pts"], "step": a["step"]}
            else:
                entry["last"] = {"correct": a["correct"], "pts": a["pts"]}
        players.append(entry)
    players.sort(key=lambda e: -e["score"])
    out = {
        "code": room["code"],
        "status": st,
        "isHost": pid == room["host"],
        "players": players,
        "count": len(room["questions"]),
        "secs": room["secs"],
        "chapter": room.get("chapter"),
        "chapterTitle": room.get("chapterTitle", ""),
        "lanUrl": lan_url(),
        "game": room.get("game", "quiz"),
        "next": room.get("next"),
        "peak": room.get("peak", PEAK_DEFAULT),
    }
    if room.get("game") == "race" and st in ("racing", "done"):
        return race_view(room, pid, now, out)
    if st in ("question", "reveal") and qi < len(room["questions"]):
        q = room["questions"][qi]
        out["qi"] = qi
        out["question"] = {"qid": q["qid"], "q": q["q"], "choices": q["choices"]}
        if dive:
            out["question"].update(word=q["word"], clue=q["clue"], keywords=q["keywords"], reject=q["reject"])
        mine = me["answers"].get(qi)
        out["myAnswer"] = mine
        if st == "question":
            out["remainingMs"] = max(0, int((room["qStart"] + room["secs"] - now) * 1000))
        else:
            out["question"]["correct"] = q["correct"]
            out["question"]["a"] = q["a"]
            out["remainingMs"] = max(0, int((room["revealStart"] + REVEAL_SECS - now) * 1000))
    if st == "done":
        # only the questions this player was around for (late joiners didn't miss the rest)
        out["results"] = [
            {"qid": q["qid"], "q": q["q"], "a": q["a"],
             "correct": bool(me["answers"].get(i, {}).get("correct"))}
            for i, q in enumerate(room["questions"]) if i >= me["fromQi"]
        ]
        if dive:
            for r, i in zip(out["results"], range(me["fromQi"], len(room["questions"]))):
                r["step"] = me["answers"].get(i, {}).get("step")
    return out


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def log_message(self, fmt, *args):
        if "/api/" not in (self.path or ""):
            super().log_message(fmt, *args)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        raw_len = self.headers.get("Content-Length")
        if raw_len is None or raw_len.strip() == "":
            return {}
        try:
            n = int(raw_len)
        except ValueError:
            raise BadRequest(400, "Bad request.")
        if n < 0:
            raise BadRequest(400, "Bad request.")
        if n == 0:
            return {}
        if n > MAX_BODY:
            raise BadRequest(413, "Request too large.")
        try:
            data = json.loads(self.rfile.read(n))
        except (ValueError, RecursionError):
            raise BadRequest(400, "Bad request.")
        if not isinstance(data, dict):
            raise BadRequest(400, "Bad request.")
        return data

    def do_GET(self):
        u = urlparse(self.path)
        if u.path == "/api/info":
            return self.send_json(200, {"ok": True, "lanUrl": lan_url(), "peaks": list(PEAKS)})
        if u.path == "/api/state":
            qs = parse_qs(u.query)
            code = (qs.get("code") or [""])[0].upper()
            pid = (qs.get("pid") or [""])[0]
            try:
                with LOCK:
                    room = ROOMS.get(code)
                    if not room or pid not in room["players"]:
                        status, obj = 404, {"error": "Room not found. It may have closed."}
                    else:
                        now = time.time()
                        room["players"][pid]["seen"] = now
                        room["touched"] = now
                        tick(room, now)
                        status, obj = 200, view(room, pid, now)
            except Exception:
                self.log_error("state failed:\n%s", traceback.format_exc())
                status, obj = 500, {"error": "Server error"}
            return self.send_json(status, obj)   # outside the lock: a slow client can't stall the room
        if u.path.startswith("/api/"):
            return self.send_json(404, {"error": "Unknown endpoint"})
        return super().do_GET()

    def do_POST(self):
        path = urlparse(self.path).path
        try:
            d = self.read_json()
            with LOCK:
                status, obj = self.handle_post(path, d, time.time())
        except BadRequest as e:
            self.close_connection = True   # body may be unread
            status, obj = e.code, {"error": str(e)}
        except Exception:
            self.log_error("POST %s failed:\n%s", path, traceback.format_exc())
            status, obj = 500, {"error": "Server error"}
        return self.send_json(status, obj)

    def handle_post(self, path, d, now):
        """Runs under LOCK. Returns (http status, json object)."""
        # drop idle rooms
        for c in [c for c, r in ROOMS.items() if now - r["touched"] > ROOM_TTL]:
            del ROOMS[c]

        if path == "/api/create":
            code, pid = new_code(), new_pid()
            ROOMS[code] = {
                "code": code, "host": pid, "status": "lobby", "touched": now,
                "questions": [], "qi": 0, "qStart": 0, "revealStart": 0, "secs": 15,
                "game": "quiz", "next": None,
                "players": {pid: self.player(d.get("name"), now)},
            }
            return 200, {"code": code, "pid": pid}

        if path not in ("/api/join", "/api/start", "/api/answer", "/api/lobby", "/api/leave",
                        "/api/settings", "/api/progress"):
            return 404, {"error": "Unknown endpoint"}

        code = str(d.get("code") or "").strip().upper()
        room = ROOMS.get(code)
        if not room:
            return 404, {"error": "No room with that code."}
        room["touched"] = now

        if path == "/api/join":
            if len(room["players"]) >= MAX_PLAYERS:
                # make room by dropping players whose tab has been gone a long time
                for p_id in [p_id for p_id, p in room["players"].items() if now - p["seen"] > GHOST_SECS]:
                    del room["players"][p_id]
                if room["host"] not in room["players"] and room["players"]:
                    room["host"] = pick_host(room, now)
            if len(room["players"]) >= MAX_PLAYERS:
                return 400, {"error": "That room is full."}
            pid = new_pid()
            me = room["players"][pid] = self.player(d.get("name"), now)
            if not room["players"].keys() - {pid}:
                room["host"] = pid
            st = room["status"]
            # questions before this one weren't theirs to miss
            me["fromQi"] = (room["qi"] if st == "question" else room["qi"] + 1 if st == "reveal"
                            else len(room["questions"]) if st == "done" else 0)
            if st == "racing":
                race_join(room, me)   # mid-race joiners start at the base with their own queue
            return 200, {"code": code, "pid": pid}

        pid = str(d.get("pid") or "")
        if pid not in room["players"]:
            return 403, {"error": "You are not in this room."}
        me = room["players"][pid]
        me["seen"] = now
        tick(room, now)

        if path == "/api/start":
            if pid != room["host"]:
                return 403, {"error": "Only the host can start."}
            if room["status"] not in ("lobby", "done"):
                return 400, {"error": "Game already running."}
            game = pick_game(d.get("game"))
            qs = self.valid_questions(d.get("questions"), game)
            if not qs:
                return 400, {"error": "Bad question set."}
            if game == "race":
                room.update(game="race", secs=0, peak=pick_peak(d.get("peak")),
                            chapter=pick_chapter(d.get("chapter")),
                            chapterTitle=str(d.get("chapterTitle") or "")[:80],
                            questions=qs, qi=0, status="racing", raceStart=now,
                            golden=random.randrange(len(qs)), winner=None, winnerName="")
                for p in room["players"].values():
                    p.update(score=0, streak=0, answers={}, fromQi=0, stage=None)
                    race_join(room, p)
                return 200, {"ok": True}
            room["game"] = game
            room["secs"] = pick_secs(game, d.get("secs"))
            room["chapter"] = pick_chapter(d.get("chapter"))
            room["chapterTitle"] = str(d.get("chapterTitle") or "")[:80]
            room["questions"] = qs
            room["qi"] = 0
            room["status"] = "question"
            room["qStart"] = now
            for p in room["players"].values():
                p.update(score=0, streak=0, answers={}, fromQi=0, stage=None)
            return 200, {"ok": True}

        if path == "/api/settings":
            if pid != room["host"]:
                return 403, {"error": "Only the host can do that."}
            if room["status"] not in ("lobby", "done"):
                return 400, {"error": "Game already running."}
            game = pick_game(d.get("game"))
            count = d.get("count")
            room["next"] = {
                "game": game,
                "chapter": pick_chapter(d.get("chapter")),
                "chapterTitle": str(d.get("chapterTitle") or "")[:80],
                "count": count if is_int(count) and 1 <= count <= 40 else 10,
                "secs": pick_secs(game, d.get("secs")),
                "peak": pick_peak(d.get("peak")),
            }
            return 200, {"ok": True}

        if path == "/api/progress" and room.get("game") == "race":
            return self.race_progress(room, me, d, now)

        if path == "/api/progress":
            qi, stage = d.get("qi"), d.get("stage")
            if not is_int(qi) or not is_int(stage) or stage not in (1, 2, 3):
                return 400, {"error": "Bad request."}
            if room["status"] != "question" or qi != room["qi"]:
                return 409, {"error": "Too late for that question."}
            if qi not in me["answers"]:
                me["stage"] = (qi, stage)
            return 200, {"ok": True}

        if path == "/api/answer" and room.get("game") == "race":
            return self.race_answer(room, pid, me, d, now)

        if path == "/api/answer":
            qi, choice = d.get("qi"), d.get("choice")
            if not is_int(qi):
                return 400, {"error": "Bad question number."}
            if room["status"] != "question" or qi != room["qi"]:
                return 409, {"error": "Too late for that question."}
            q = room["questions"][qi]
            if room.get("game") == "dive":
                return self.dive_answer(room, me, qi, q, d.get("step"), choice, now)
            if not is_int(choice) or not 0 <= choice < len(q["choices"]):
                return 400, {"error": "Bad choice."}
            if qi in me["answers"]:
                return 200, {"ok": True}
            correct = choice == q["correct"]
            left = max(0.0, room["qStart"] + room["secs"] - now)
            pts = 0
            if correct:
                me["streak"] += 1
                pts = 100 + round(100 * left / room["secs"]) + 10 * min(me["streak"] - 1, 5)
            else:
                me["streak"] = 0
            me["score"] += pts
            me["answers"][qi] = {"choice": choice, "correct": correct, "pts": pts}
            tick(room, now)
            return 200, {"ok": True}

        if path == "/api/lobby":
            if pid != room["host"]:
                return 403, {"error": "Only the host can do that."}
            room["status"] = "lobby"
            room["questions"] = []
            room["qi"] = 0
            room["winner"], room["winnerName"] = None, ""
            for p in room["players"].values():
                p.update(score=0, streak=0, answers={}, fromQi=0, stage=None, race=None)
            return 200, {"ok": True}

        # /api/leave
        del room["players"][pid]
        if not room["players"]:
            del ROOMS[code]
        else:
            if room["host"] == pid:
                room["host"] = pick_host(room, now)
            tick(room, now)   # the leaver may have been the last one the round was waiting on
        return 200, {"ok": True}

    @staticmethod
    def race_progress(room, me, d, now):
        """Race progress for the caller's CURRENT question: stage, tile colours, wrong tries, typing ping.
        Colours and counts only: letters, typed text and its length are never accepted or stored."""
        pos, stage = d.get("pos"), d.get("stage")
        if not is_int(pos) or not is_int(stage) or stage not in (1, 2, 3):
            return 400, {"error": "Bad request."}
        tiles, tries, typing = d.get("tiles"), d.get("tries"), d.get("typing")
        if tiles is not None and (
                not isinstance(tiles, list) or len(tiles) > 6
                or not all(isinstance(row, list) and len(row) <= 11
                           and all(isinstance(c, str) and c in TILE_COLOURS for c in row) for row in tiles)):
            return 400, {"error": "Bad tiles."}
        if tries is not None and (not is_int(tries) or not 0 <= tries <= 20):
            return 400, {"error": "Bad tries."}
        r = me.get("race")
        if room["status"] != "racing" or r is None or pos != r["pos"]:
            return 409, {"error": "That question is already over."}
        r["stage"] = stage
        if tiles is not None:
            r["tiles"] = [list(row) for row in tiles]
        if tries is not None:
            r["tries"] = tries
        if typing is True and stage in (1, 2):
            r["typingAt"] = now
        return 200, {"ok": True}

    @staticmethod
    def race_answer(room, pid, me, d, now):
        """Race answer for the caller's current question.
        step 1 recall / 2 letter lab (client graded) climb 300 / 200; step 3 pick (server graded) climbs 100
        or is a complete miss; step 0 gave up = complete miss. Golden question climbs double.
        A complete miss falls to the start of the current stage (stage_start): alt 0 except in the Space race.
        Misses and pick-only answers come back REVIEW_GAP questions later (once; review copies don't requeue)."""
        pos, step, choice = d.get("pos"), d.get("step"), d.get("choice")
        if not is_int(pos) or not is_int(step) or step not in (0, 1, 2, 3):
            return 400, {"error": "Bad request."}
        r = me.get("race")
        if room["status"] != "racing" or r is None:
            return 409, {"error": "The race is over."}
        if pos != r["pos"]:
            return 409, {"error": "That question is already done."}
        deck = room["questions"]
        race_fill(r, len(deck), pos)
        it = r["queue"][pos]
        q = deck[it["i"]]
        if step == 3 and (not is_int(choice) or not 0 <= choice < len(q["choices"])):
            return 400, {"error": "Bad choice."}
        correct = step in (1, 2) or (step == 3 and choice == q["correct"])
        golden = it["i"] == room.get("golden") and not it["review"]
        peak = room.get("peak", PEAK_DEFAULT)
        if correct:
            delta = RACE_CLIMB[step] * (2 if golden else 1)
            r["alt"] = min(peak, r["alt"] + delta)
            r["solved"] += 1
            r["streak"] += 1
        else:
            start = stage_start(peak, r["alt"])
            delta = start - r["alt"]   # complete miss: back to the start of the stage
            r["alt"] = start
            r["misses"] += 1
            r["streak"] = 0
        requeued = False
        if not it["review"] and (not correct or step == 3):
            at = pos + 1 + REVIEW_GAP
            race_fill(r, len(deck), at)
            # tiny decks: skip it if the next pass brings the same question back sooner anyway
            if not any(e["i"] == it["i"] for e in r["queue"][pos + 1:at + 1]):
                r["queue"].insert(at, {"i": it["i"], "review": True})
                requeued = True
        hist = {"i": it["i"], "qid": q["qid"], "step": step, "correct": correct, "delta": delta,
                "alt": r["alt"], "golden": golden, "review": it["review"], "requeued": requeued}
        if step == 3:
            hist["choice"] = choice
        r["history"].append(hist)
        r["last"] = {"step": step, "correct": correct, "delta": delta, "alt": r["alt"], "golden": golden,
                     "review": it["review"], "at": now, "n": len(r["history"])}
        r["pos"] = pos + 1
        r["stage"], r["tiles"], r["tries"], r["typingAt"] = 1, [], 0, 0.0
        race_fill(r, len(deck), r["pos"] + REVIEW_GAP + 1)
        won = r["alt"] >= peak
        if won:                        # first to the peak wins; LOCK makes this race-free
            room["status"] = "done"
            room["winner"] = pid
            room["winnerName"] = me["name"]
        return 200, {"ok": True, "correct": correct, "delta": delta, "alt": r["alt"], "won": won,
                     "golden": golden, "review": it["review"], "requeued": requeued,
                     "a": q["a"], "correctChoice": q["correct"]}

    @staticmethod
    def dive_answer(room, me, qi, q, step, choice, now):
        """Gene Dive answer: step 1 recall / 2 letter lab (client graded), 3 pick (server graded), 0 gave up."""
        if not is_int(step) or step not in (0, 1, 2, 3):
            return 400, {"error": "Bad step."}
        if step == 3 and (not is_int(choice) or not 0 <= choice < len(q["choices"])):
            return 400, {"error": "Bad choice."}
        if qi in me["answers"]:
            return 200, {"ok": True}
        correct = step in (1, 2) or (step == 3 and choice == q["correct"])
        left = max(0.0, room["qStart"] + room["secs"] - now)
        pts = 0
        if correct:
            me["streak"] += 1
            pts = DIVE_BASE[step] + round(100 * left / room["secs"]) + 10 * min(me["streak"] - 1, 5)
        else:
            me["streak"] = 0
        me["score"] += pts
        ans = {"step": step, "correct": correct, "pts": pts}
        if step == 3:
            ans["choice"] = choice
        me["answers"][qi] = ans
        me["stage"] = None
        tick(room, now)
        return 200, {"ok": True}

    @staticmethod
    def player(name, now):
        return {"name": clean_name(name), "score": 0, "streak": 0, "answers": {}, "seen": now, "fromQi": 0,
                "stage": None, "race": None}

    @staticmethod
    def valid_dive_fields(q):
        """word/clue/keywords/reject for a Gene Dive question, or None if any is bad."""
        word, clue, kws, rej = q.get("word"), q.get("clue"), q.get("keywords"), q.get("reject")
        if not isinstance(word, str) or not WORD_RE.fullmatch(word):
            return None
        if not isinstance(clue, str) or len(clue) > 300:
            return None
        # real chapter data has keyword groups up to ~280 chars and reject regexes up to ~420
        if (not isinstance(kws, list) or not 1 <= len(kws) <= 8
                or not all(isinstance(k, str) and len(k) <= KEYWORD_MAX for k in kws)):
            return None
        if rej is not None and (not isinstance(rej, str) or len(rej) > REJECT_MAX):
            return None
        return {"word": word, "clue": clue, "keywords": list(kws), "reject": rej}

    @staticmethod
    def valid_questions(raw, game="quiz"):
        if not isinstance(raw, list) or not 1 <= len(raw) <= 40:
            return None
        out = []
        for q in raw:
            if not isinstance(q, dict):
                return None
            ch = q.get("choices")
            if (not isinstance(ch, list) or not 2 <= len(ch) <= 6
                    or not all(isinstance(c, str) for c in ch)):
                return None
            cor = q.get("correct")
            if not is_int(cor) or not 0 <= cor < len(ch):
                return None
            item = {
                "qid": q.get("qid") if is_int(q.get("qid")) else 0,
                "q": str(q.get("q") or "")[:300],
                "a": str(q.get("a") or "")[:300],
                "choices": [c[:300] for c in ch],
                "correct": cor,
            }
            if game in ("dive", "race"):
                extra = Handler.valid_dive_fields(q)
                if extra is None:
                    return None
                item.update(extra)
            out.append(item)
        return out


class Server(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 128   # default 5 drops connections when a classroom polls at once


if __name__ == "__main__":
    # With no port given, use 8000, or the next free port if 8000 is taken (e.g. an old server still running).
    explicit = len(sys.argv) > 1
    srv = None
    for port in ([PORT] if explicit else range(PORT, PORT + 20)):
        try:
            srv = Server(("0.0.0.0", port), Handler)
            break
        except OSError:
            continue
    if srv is None:
        print(f"Port {PORT} is already in use. The server is probably already running in another window.")
        print(f"Open http://localhost:{PORT}/ to play, or close the other window first.")
        sys.exit(1)
    if port != PORT:
        print(f"(Port {PORT} is busy, probably an older server still running, so this one uses port {port}.)")
        PORT = port
        _lan_cache["t"] = 0.0
    print("Bio Study Arcade server is running.")
    print(f"  On this computer:  http://localhost:{PORT}/")
    print(f"  Others join at:    {lan_url()}")
    print("Keep this window open while you play. Press Ctrl+C to stop.")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
