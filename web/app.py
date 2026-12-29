"""Werewolf without a game master: the server is the narrator, every player uses their own phone.

Rooms live in memory only (a restart ends running games; nothing is stored on disk). No accounts: a room code
to join, and a per-player secret (kept in the phone's localStorage) to reconnect.

    POST /api/create {name}                  -> {code, pid, secret}        new room, caller is host
    POST /api/join   {code, name}            -> {code, pid, secret}        lobby only
    POST /api/act    {code, pid, secret, action, ...}                      every game action
    GET  /api/stream?c=CODE&p=PID&s=SECRET   Server-Sent Events: the caller's own view of the game, on every change

Each view is computed per player: roles a player may not know are never sent to their phone.
At night EVERY living player gets a task (sleepers tap a glowing star), so in a room nobody can tell from who is
tapping which roles are awake; a night stage ends when all living players have answered or its timer runs out.
"""
import json, os, random, re, secrets, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

STATIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
PORT = int(os.environ.get("PORT", "8080"))
SITE_HOST = os.environ.get("SITE_HOST", "")          # public host name; unset = POSTs must come from the Host they hit
# Header holding the real client IP when behind a proxy that always sets it (e.g. Cf-Connecting-Ip behind a
# Cloudflare tunnel). Leave unset when clients reach the app directly: they could forge it to dodge rate limits.
PROXY_IP_HEADER = os.environ.get("TRUST_PROXY_HEADER", "")
MAX_ROOMS, MAX_PLAYERS, MIN_PLAYERS, MAX_STREAMS = 300, 20, 4, 600
CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ"
ROLES = ["werewolf", "seer", "doctor", "witch", "hunter", "cupid", "villager"]
HUNTER_SECS = 60
BOT_SPEED = float(os.environ.get("BOT_SPEED", "1"))     # tests only: scales the bots' thinking time

COND = threading.Condition()    # one lock for all game state; notify_all wakes the streams
ROOMS = {}
STREAMS = [0]
HITS = {}                       # ip -> [timestamps] for create/join rate limits


class Err(Exception):
    pass


# ---------------------------------------------------------------- helpers

def now():
    return time.time()


def bump(r):
    r["v"] += 1
    r["touched"] = now()
    COND.notify_all()


def suggest(n):
    w = 1 if n <= 5 else 2 if n <= 9 else 3 if n <= 13 else 4
    roles = {"werewolf": w, "seer": 1 if n >= 4 else 0, "doctor": 1 if n >= 5 else 0,
             "hunter": 1 if n >= 6 else 0, "witch": 1 if n >= 7 else 0, "cupid": 1 if n >= 8 else 0}
    return roles


def clean_name(s):
    s = re.sub(r"[\x00-\x1f\x7f<>]", "", str(s or "")).strip()
    s = re.sub(r"\s+", " ", s)
    if not 1 <= len(s) <= 20:
        raise Err("name")
    return s


def alive(r):
    return [pid for pid in r["order"] if r["players"][pid]["alive"]]


def role(r, pid):
    return r["players"][pid]["role"]


def is_wolf(r, pid):
    return role(r, pid) == "werewolf"


def in_setup(r, rl):
    return r["setup"].get(rl, 0) > 0


def new_player(name, host=False, bot=False):
    return {"name": name, "secret": secrets.token_urlsafe(18), "alive": True, "role": None, "conn": 0,
            "notes": [], "host": host, "bot": bot}


def new_room(code, host_pid, host_name):
    r = {"code": code, "v": 0, "created": now(), "touched": now(), "host": host_pid, "order": [host_pid],
         "players": {host_pid: new_player(host_name, True)}, "phase": "lobby",
         "settings": {"auto": True, "roles": suggest(1), "reveal": True, "dead_see": True,
                      "discuss": 180, "night": 90, "vote": 90, "doctor_self": True},
         "log": [], "winner": None, "game": 0}
    reset_game(r)
    return r


def reset_game(r):
    r.update({"phase": "lobby", "day": 0, "stage": None, "stages": [], "acts": {}, "deadline": None,
              "night": {}, "lovers": None, "heal_used": False, "poison_used": False, "last_protected": None,
              "hunters": [], "hunter": None, "after": None, "log": [], "winner": None, "setup": {}})
    for p in r["players"].values():
        p.update({"alive": True, "role": None, "notes": []})


def autosuggest(r):
    if r["settings"]["auto"]:
        r["settings"]["roles"] = suggest(len(r["order"]))


# ---------------------------------------------------------------- game flow

def start_game(r):
    n = len(r["order"])
    roles = {k: int(v) for k, v in r["settings"]["roles"].items() if k in ROLES and k != "villager"}
    special = sum(roles.values())
    w = roles.get("werewolf", 0)
    if n < MIN_PLAYERS:
        raise Err("min_players")
    if w < 1 or special > n or w >= n - w:
        raise Err("bad_roles")
    deck = [k for k, c in roles.items() for _ in range(c)] + ["villager"] * (n - special)
    random.shuffle(deck)
    reset_game(r)
    r["game"] += 1
    r["setup"] = dict(roles, villager=n - special)
    for pid, rl in zip(r["order"], deck):
        r["players"][pid]["role"] = rl
    r["day"] = 1
    start_night(r)


def start_night(r):
    r["phase"] = "night"
    r["stages"] = (["cupid"] if r["day"] == 1 and in_setup(r, "cupid") else []) + ["main"] + \
                  (["witch"] if in_setup(r, "witch") else [])
    r["night"] = {"victim": None, "doctor": None, "heal": False, "poison": None}
    r["log"].append({"t": "night", "day": r["day"]})
    begin_stage(r, 0)


def begin_stage(r, i):
    r["stage"] = r["stages"][i]
    r["acts"] = {}
    secs = r["settings"]["night"]
    r["deadline"] = now() + secs if secs else None


def task_for(r, pid):
    """What this player must do now (None = nothing). Stages that exist in the setup always run, even when the
    role is dead or out of potions, so the night's length and shape leak nothing."""
    p, ph = r["players"][pid], r["phase"]
    if ph == "hunter":
        if pid == r["hunter"]:
            return {"type": "pick", "kind": "hunter", "options": [q for q in alive(r) if q != pid], "skip": True}
        return {"type": "wait", "kind": "hunter"} if p["alive"] else {"type": "dead"}
    if ph in ("lobby", "end"):
        return None
    if not p["alive"]:
        return {"type": "dead"}
    others = [q for q in alive(r) if q != pid]
    rl, st = p["role"], r["stage"]
    # sleepers tap a glowing star (same motion as a pick + confirm, but nothing that looks like a vote)
    glow = random.Random("%s|%s|%s|%s" % (pid, r["game"], r["day"], r["stage"])).randrange(6)
    sleep = {"type": "sleep", "kind": "sleep", "n": 6, "glow": glow}
    if ph == "night":
        if st == "cupid":
            return {"type": "pick2", "kind": "cupid", "options": alive(r)} if rl == "cupid" else sleep
        if st == "main":
            if rl == "werewolf":
                return {"type": "pick", "kind": "wolf", "options": [q for q in alive(r) if not is_wolf(r, q)]}
            if rl == "seer":
                return {"type": "pick", "kind": "seer", "options": others, "final": True}
            if rl == "doctor":
                opts = alive(r) if r["settings"]["doctor_self"] else others
                return {"type": "pick", "kind": "doctor", "options": [q for q in opts if q != r["last_protected"]]}
            return sleep
        if st == "witch":
            if rl != "witch":
                return sleep
            v = r["night"]["victim"]
            can_heal, can_poison = bool(v) and not r["heal_used"], not r["poison_used"]
            if not (can_heal or can_poison):
                return {"type": "ack", "kind": "witch_none", "victim": v}
            return {"type": "witch", "victim": v, "can_heal": can_heal, "can_poison": can_poison, "options": others}
    if ph == "day":
        return {"type": "ready"}
    if ph == "vote":
        return {"type": "pick", "kind": "vote", "options": others, "none": True}
    return None


def submit(r, pid, a):
    t = task_for(r, pid)
    if not t or t["type"] in ("dead", "wait"):
        raise Err("no_task")
    if t.get("final") and pid in r["acts"]:
        raise Err("final")
    ty = t["type"]
    if ty == "pick":
        tgt = a.get("target")
        if tgt is None:
            if not (t.get("skip") or t.get("none")):
                raise Err("pick")
        elif tgt not in t["options"]:
            raise Err("pick")
        r["acts"][pid] = {"target": tgt}
        if t["kind"] == "seer":
            r["players"][pid]["notes"].append({"t": "seer", "day": r["day"], "p": tgt, "wolf": is_wolf(r, tgt)})
    elif ty == "pick2":
        ts = a.get("targets") or []
        if len(ts) != 2 or ts[0] == ts[1] or any(x not in t["options"] for x in ts):
            raise Err("pick")
        r["acts"][pid] = {"targets": ts}
    elif ty == "witch":
        heal = bool(a.get("heal")) and t["can_heal"]
        poison = a.get("poison") if t["can_poison"] else None
        if poison is not None and poison not in t["options"]:
            raise Err("pick")
        r["acts"][pid] = {"heal": heal, "poison": poison}
    elif ty in ("ack", "sleep"):
        r["acts"][pid] = {}
    elif ty == "ready":
        if a.get("ready", True):
            r["acts"][pid] = {}
        else:
            r["acts"].pop(pid, None)
    check_complete(r)


def check_complete(r):
    ph = r["phase"]
    if ph == "hunter":
        done = r["hunter"] in r["acts"]
    elif ph in ("night", "day", "vote"):
        done = all(q in r["acts"] for q in alive(r))
    else:
        return
    if done:
        end_stage(r)


def end_stage(r):
    ph, acts = r["phase"], r["acts"]
    if ph == "night":
        st, n = r["stage"], r["night"]
        if st == "cupid":
            for pid, a in acts.items():
                if role(r, pid) == "cupid" and a.get("targets"):
                    x, y = a["targets"]
                    if r["players"][x]["alive"] and r["players"][y]["alive"]:
                        r["lovers"] = [x, y]
                        r["players"][x]["notes"].append({"t": "lover", "day": r["day"], "p": y})
                        r["players"][y]["notes"].append({"t": "lover", "day": r["day"], "p": x})
                        r["players"][pid]["notes"].append({"t": "cupid", "day": r["day"], "p": x, "q": y})
        elif st == "main":
            votes = {}
            for pid, a in acts.items():
                if is_wolf(r, pid) and r["players"][pid]["alive"] and a.get("target"):
                    votes[a["target"]] = votes.get(a["target"], 0) + 1
            if votes:
                top = max(votes.values())
                n["victim"] = random.choice([k for k, c in votes.items() if c == top])
            doc = next((a.get("target") for pid, a in acts.items() if role(r, pid) == "doctor"), None)
            n["doctor"] = doc
            r["last_protected"] = doc
        elif st == "witch":
            for pid, a in acts.items():
                if role(r, pid) == "witch":
                    if a.get("heal") and n["victim"] and not r["heal_used"]:
                        n["heal"], r["heal_used"] = True, True
                    if a.get("poison") and not r["poison_used"]:
                        n["poison"], r["poison_used"] = a["poison"], True
        i = r["stages"].index(st) + 1
        if i < len(r["stages"]):
            begin_stage(r, i)
        else:
            dawn(r)
    elif ph == "hunter":
        h = r["hunter"]
        tgt = (acts.get(h) or {}).get("target")
        r["hunters"].pop(0)
        if tgt and r["players"][tgt]["alive"]:
            r["log"].append({"t": "shot", "day": r["day"], "by": h, "p": tgt})
            kill(r, tgt, "hunter")
        else:
            r["log"].append({"t": "noshot", "day": r["day"], "by": h})
        after_deaths(r, r["after"])
    elif ph == "day":
        start_vote(r)
    elif ph == "vote":
        resolve_vote(r)


def dawn(r):
    n, deaths = r["night"], []
    v = n["victim"]
    if v and not (v == n["doctor"] or n["heal"]):
        deaths.append(v)
    if n["poison"] and n["poison"] not in deaths:
        deaths.append(n["poison"])
    random.shuffle(deaths)
    r["log"].append({"t": "dawn", "day": r["day"], "n": len(deaths)})
    for d in deaths:
        kill(r, d, "night")
    after_deaths(r, "day")


def kill(r, pid, cause):
    p = r["players"][pid]
    if not p["alive"]:
        return
    p["alive"] = False
    r["log"].append({"t": "death", "day": r["day"], "p": pid, "cause": cause,
                     "role": p["role"] if r["settings"]["reveal"] else None})
    if p["role"] == "hunter":
        r["hunters"].append(pid)
    if r["lovers"] and pid in r["lovers"]:
        other = r["lovers"][1] if r["lovers"][0] == pid else r["lovers"][0]
        kill(r, other, "heartbreak")


def after_deaths(r, nxt):
    r["after"] = nxt
    if r["hunters"]:
        r["phase"], r["hunter"], r["acts"], r["stage"] = "hunter", r["hunters"][0], {}, None
        r["deadline"] = now() + HUNTER_SECS
        return
    w = winner(r)
    if w:
        finish(r, w)
    elif nxt == "day":
        r["phase"], r["stage"], r["acts"] = "day", None, {}
        secs = r["settings"]["discuss"]
        r["deadline"] = now() + secs if secs else None
        r["log"].append({"t": "day", "day": r["day"]})
    else:
        r["day"] += 1
        start_night(r)


def start_vote(r):
    r["phase"], r["acts"] = "vote", {}
    secs = r["settings"]["vote"]
    r["deadline"] = now() + secs if secs else None


def resolve_vote(r):
    votes = {pid: (a or {}).get("target") for pid, a in r["acts"].items() if r["players"][pid]["alive"]}
    tally = {}
    for t in votes.values():
        tally[t] = tally.get(t, 0) + 1          # None = "no one"
    out = None
    named = {k: c for k, c in tally.items() if k}
    if named:
        top = max(named.values())
        leaders = [k for k, c in named.items() if c == top]
        if len(leaders) == 1 and top > tally.get(None, 0):
            out = leaders[0]
    r["log"].append({"t": "vote", "day": r["day"], "votes": votes, "out": out})
    if out:
        kill(r, out, "vote")
    after_deaths(r, "night")


def winner(r):
    al = alive(r)
    if not al:
        return "nobody"
    lv = r["lovers"]
    if lv and set(al) == set(lv) and is_wolf(r, lv[0]) != is_wolf(r, lv[1]):
        return "lovers"
    wolves = [q for q in al if is_wolf(r, q)]
    if not wolves:
        return "village"
    if len(wolves) >= len(al) - len(wolves):
        return "wolves"
    return None


def finish(r, w):
    r.update({"phase": "end", "winner": w, "deadline": None, "stage": None, "acts": {}})
    r["log"].append({"t": "end", "day": r["day"], "w": w})


def bot_move(r, pid, t):
    """A random legal answer. Bot werewolves follow their pack's pick when there is one."""
    ty = t["type"]
    if ty == "pick":
        opts = t["options"]
        if t["kind"] == "wolf":
            pack = [a.get("target") for q, a in r["acts"].items() if is_wolf(r, q) and a.get("target")]
            if pack:
                return {"target": random.choice(pack)}
        if (t.get("none") and random.random() < 0.15) or not opts:
            return {"target": None}
        return {"target": random.choice(opts)}
    if ty == "pick2":
        return {"targets": random.sample(t["options"], 2)}
    if ty == "witch":
        return {"heal": t["can_heal"] and random.random() < 0.5,
                "poison": random.choice(t["options"]) if t["can_poison"] and t["options"] and random.random() < 0.2 else None}
    return {}


def bots(r):
    """Test players: each answers its task a few seconds after it appears (longer in the day: humans talk first)."""
    if r["phase"] in ("lobby", "end"):
        return
    key = (r["game"], r["day"], r["phase"], r["stage"], r["hunter"])
    due = r.setdefault("botdue", {})
    for pid in r["order"]:
        p = r["players"][pid]
        if not p.get("bot") or pid in r["acts"]:
            continue
        t = task_for(r, pid)
        if not t or t["type"] in ("dead", "wait"):
            continue
        k, when = due.get(pid, (None, 0))
        if k != key:
            delay = (random.uniform(8, 15) if r["phase"] == "day" else random.uniform(1.5, 4)) * BOT_SPEED
            due[pid] = (key, now() + delay)
            continue
        if now() >= when:
            submit(r, pid, bot_move(r, pid, t))
            bump(r)
            return              # the phase may have moved on: re-evaluate on the next tick


def tick():
    while True:
        time.sleep(0.5)
        with COND:
            t = now()
            for code, r in list(ROOMS.items()):
                try:
                    bots(r)
                except Err:
                    pass
                if r["deadline"] and t >= r["deadline"]:
                    r["deadline"] = None
                    end_stage(r)
                    bump(r)
                idle = t - r["touched"]
                live = sum(p["conn"] for p in r["players"].values())
                if idle > 12 * 3600 or (idle > 2 * 3600 and live == 0):
                    del ROOMS[code]
                    COND.notify_all()
            for ip in list(HITS):
                HITS[ip] = [x for x in HITS[ip] if t - x < 3600]
                if not HITS[ip]:
                    del HITS[ip]


# ---------------------------------------------------------------- views

def view(r, pid):
    me = r["players"][pid]
    ph = r["phase"]
    see_all = ph == "end" or (ph != "lobby" and not me["alive"] and r["settings"]["dead_see"])
    lovers = r["lovers"] or []
    players = []
    for q in r["order"]:
        p = r["players"][q]
        d = {"id": q, "name": p["name"], "alive": p["alive"], "online": p["conn"] > 0 or p.get("bot", False),
             "host": q == r["host"], "bot": p.get("bot", False)}
        if ph != "lobby" and (see_all or q == pid or (me["role"] == "werewolf" and p["role"] == "werewolf")
                              or (not p["alive"] and r["settings"]["reveal"])):
            d["role"] = p["role"]
        if q in lovers and (see_all or pid in lovers or (me["role"] == "cupid")):
            d["lover"] = True
        players.append(d)
    out = {"code": r["code"], "me": pid, "host": r["host"] == pid, "phase": ph, "stage": r["stage"],
           "day": r["day"], "game": r["game"], "settings": r["settings"], "setup": r["setup"],
           "players": players, "log": r["log"], "notes": me["notes"], "winner": r["winner"],
           "deadline": int(r["deadline"] * 1000) if r["deadline"] else None, "now": int(now() * 1000),
           "suggest": suggest(len(r["order"])), "min_players": MIN_PLAYERS, "max_players": MAX_PLAYERS}
    t = task_for(r, pid)
    out["task"] = t
    out["mine"] = r["acts"].get(pid)
    if ph in ("night", "day", "vote"):
        al = alive(r)
        out["progress"] = [sum(1 for q in al if q in r["acts"]), len(al)]
    if t and t.get("kind") == "wolf":
        out["pack"] = {q: (a or {}).get("target") for q, a in r["acts"].items() if is_wolf(r, q) and q != pid}
    if ph == "hunter":
        out["hunter"] = r["hunter"]
    return out


# ---------------------------------------------------------------- HTTP

def rate_ok(ip, limit):
    h = HITS.setdefault(ip, [])
    if len(h) >= limit:
        return False
    h.append(now())
    return True


def new_code():
    for _ in range(100):
        c = "".join(secrets.choice(CODE_CHARS) for _ in range(4))
        if c not in ROOMS:
            return c
    raise Err("busy")


def auth(body):
    r = ROOMS.get(str(body.get("code", "")).upper())
    if not r:
        raise Err("no_room")
    p = r["players"].get(str(body.get("pid", "")))
    if not p or not secrets.compare_digest(p["secret"], str(body.get("secret", ""))):
        raise Err("no_player")
    return r, str(body["pid"])


def act(body):
    r, pid = auth(body)
    a, host, ph = body.get("action"), r["host"] == pid, r["phase"]
    if a == "submit":
        submit(r, pid, body)
    elif a == "settings":
        if not host or ph != "lobby":
            raise Err("host_only")
        s, new = r["settings"], body.get("settings") or {}
        if "roles" in new:
            roles = {k: max(0, min(MAX_PLAYERS, int(v))) for k, v in new["roles"].items() if k in ROLES and k != "villager"}
            for k in ("seer", "doctor", "witch", "hunter", "cupid"):
                roles[k] = min(roles.get(k, 0), 1)
            s["roles"], s["auto"] = roles, False
        if new.get("auto"):
            s["auto"] = True
            autosuggest(r)
        for k in ("reveal", "dead_see", "doctor_self"):
            if k in new:
                s[k] = bool(new[k])
        for k, hi in (("discuss", 1800), ("night", 600), ("vote", 600)):
            if k in new:
                s[k] = max(0, min(hi, int(new[k])))
    elif a == "kick":
        tgt = body.get("target")
        if not host or ph != "lobby" or tgt not in r["players"] or tgt == pid:
            raise Err("host_only")
        del r["players"][tgt]
        r["order"].remove(tgt)
        autosuggest(r)
    elif a == "addbot":
        if not host or ph != "lobby":
            raise Err("host_only")
        if len(r["order"]) >= MAX_PLAYERS:
            raise Err("full")
        names = {p["name"] for p in r["players"].values()}
        k = next(i for i in range(1, 100) if "Bot %d" % i not in names)
        q = secrets.token_hex(4)
        r["players"][q] = new_player("Bot %d" % k, bot=True)
        r["order"].append(q)
        autosuggest(r)
    elif a == "leave":
        if ph != "lobby":
            raise Err("in_game")
        del r["players"][pid]
        r["order"].remove(pid)
        if not r["order"]:
            del ROOMS[r["code"]]
            COND.notify_all()
            return {}
        humans = [q for q in r["order"] if not r["players"][q].get("bot")]
        if not humans:                      # only bots left: close the room
            del ROOMS[r["code"]]
            COND.notify_all()
            return {}
        if host:
            r["host"] = humans[0]
        autosuggest(r)
    elif a == "start":
        if not host or ph != "lobby":
            raise Err("host_only")
        start_game(r)
    elif a == "skip":
        if not host or ph in ("lobby", "end"):
            raise Err("host_only")
        r["deadline"] = None
        end_stage(r)
    elif a == "abort":
        if not host or ph in ("lobby", "end"):
            raise Err("host_only")
        finish(r, "aborted")
    elif a == "again":
        if not host or ph != "end":
            raise Err("host_only")
        reset_game(r)
        autosuggest(r)
    elif a == "makehost":
        tgt = body.get("target")
        if not host or tgt not in r["players"] or r["players"][tgt].get("bot"):
            raise Err("host_only")
        r["host"] = tgt
    else:
        raise Err("action")
    bump(r)
    return {}


class H(BaseHTTPRequestHandler):
    server_version = "ww"
    sys_version = ""

    def log_message(self, fmt, *args):
        pass

    def ip(self):
        return (PROXY_IP_HEADER and self.headers.get(PROXY_IP_HEADER)) or self.client_address[0]

    def common(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; "
                         "connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")

    def send_json(self, code, obj):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        self.common()
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        u = urlparse(self.path)
        if u.path == "/healthz":
            # "playing": games past the lobby with someone connected or active in the last 10 minutes; a deploy
            # (restart) ends them, so a deploy script can wait for 0
            with COND:
                t = now()
                playing = sum(1 for r in ROOMS.values() if r["phase"] not in ("lobby", "end")
                              and (any(p["conn"] for p in r["players"].values()) or t - r["touched"] < 600))
            return self.send_json(200, {"ok": True, "playing": playing})
        if u.path == "/api/stream":
            return self.stream(parse_qs(u.query))
        name = "index.html" if u.path in ("/", "/index.html") else u.path.removeprefix("/static/")
        if "/" in name or name.startswith(".") or not os.path.isfile(os.path.join(STATIC, name)):
            return self.send_json(404, {"error": "not_found"})
        ctype = {"html": "text/html; charset=utf-8", "js": "text/javascript", "css": "text/css",
                 "svg": "image/svg+xml", "webmanifest": "application/manifest+json", "png": "image/png"}
        with open(os.path.join(STATIC, name), "rb") as f:
            b = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype.get(name.rsplit(".", 1)[-1], "application/octet-stream"))
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-cache")
        self.common()
        self.end_headers()
        self.wfile.write(b)

    def do_POST(self):
        u = urlparse(self.path)
        try:
            n = int(self.headers.get("Content-Length") or 0)
            if n > 4096:
                raise Err("too_big")
            body = json.loads(self.rfile.read(n) or b"{}")
            if not isinstance(body, dict):
                raise Err("bad_json")
            origin = self.headers.get("Origin")
            if origin is not None and not os.environ.get("ALLOW_ANY_ORIGIN"):
                host = SITE_HOST or self.headers.get("Host", "")
                if urlparse(origin).netloc != host:
                    raise Err("origin")
            with COND:
                if u.path == "/api/create":
                    if not rate_ok(self.ip(), 30):
                        raise Err("slow_down")
                    if len(ROOMS) >= MAX_ROOMS:
                        raise Err("busy")
                    name = clean_name(body.get("name"))
                    code, pid = new_code(), secrets.token_hex(4)
                    ROOMS[code] = r = new_room(code, pid, name)
                    out = {"code": code, "pid": pid, "secret": r["players"][pid]["secret"]}
                elif u.path == "/api/join":
                    if not rate_ok(self.ip(), 120):
                        raise Err("slow_down")
                    r = ROOMS.get(str(body.get("code", "")).strip().upper())
                    if not r:
                        raise Err("no_room")
                    if r["phase"] != "lobby":
                        raise Err("in_game")
                    if len(r["order"]) >= MAX_PLAYERS:
                        raise Err("full")
                    name = clean_name(body.get("name"))
                    if any(p["name"].lower() == name.lower() for p in r["players"].values()):
                        raise Err("name_taken")
                    pid = secrets.token_hex(4)
                    r["players"][pid] = new_player(name)
                    r["order"].append(pid)
                    autosuggest(r)
                    bump(r)
                    out = {"code": r["code"], "pid": pid, "secret": r["players"][pid]["secret"]}
                elif u.path == "/api/act":
                    out = act(body)
                else:
                    return self.send_json(404, {"error": "not_found"})
            self.send_json(200, out)
        except Err as e:
            self.send_json(400, {"error": str(e)})
        except (ValueError, TypeError, KeyError, AttributeError):
            self.send_json(400, {"error": "bad_request"})

    def stream(self, q):
        body = {"code": (q.get("c") or [""])[0], "pid": (q.get("p") or [""])[0], "secret": (q.get("s") or [""])[0]}
        with COND:
            try:
                r, pid = auth(body)
            except Err as e:
                return self.send_json(403, {"error": str(e)})
            if STREAMS[0] >= MAX_STREAMS:
                return self.send_json(503, {"error": "busy"})
            STREAMS[0] += 1
            r["players"][pid]["conn"] += 1
            bump(r)
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Accel-Buffering", "no")
        self.common()
        self.end_headers()
        last = -1
        try:
            while True:
                with COND:
                    while True:
                        r = ROOMS.get(r["code"])
                        if not r or pid not in r["players"]:
                            data = "event: gone\ndata: {}\n\n"
                            break
                        if r["v"] != last:
                            last = r["v"]
                            data = "data: " + json.dumps(view(r, pid)) + "\n\n"
                            break
                        if not COND.wait(15):
                            data = ": ping\n\n"
                            break
                self.wfile.write(data.encode())
                self.wfile.flush()
                if data.startswith("event: gone"):
                    return
        except (BrokenPipeError, ConnectionResetError, TimeoutError, OSError):
            pass
        finally:
            with COND:
                STREAMS[0] -= 1
                rr = ROOMS.get(body["code"].upper())
                if rr and pid in rr["players"]:
                    rr["players"][pid]["conn"] -= 1
                    bump(rr)


class Server(ThreadingHTTPServer):
    daemon_threads = True


if __name__ == "__main__":
    threading.Thread(target=tick, daemon=True).start()
    print("werewolf on :%d" % PORT, flush=True)
    Server(("0.0.0.0", PORT), H).serve_forever()
