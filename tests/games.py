"""Drive the werewolf server through HTTP: random full games, leak checks, termination."""
import http.client, json, random, sys

IP = ["10.0.0.1"]
HOST, PORT = "127.0.0.1", int(sys.argv[1])


def post(path, body):
    c = http.client.HTTPConnection(HOST, PORT, timeout=5)
    c.request("POST", path, json.dumps(body), {"Content-Type": "application/json", "Cf-Connecting-Ip": IP[0]})
    r = c.getresponse()
    return r.status, json.loads(r.read())


def view(s):
    c = http.client.HTTPConnection(HOST, PORT, timeout=5)
    c.request("GET", "/api/stream?c=%s&p=%s&s=%s" % (s["code"], s["pid"], s["secret"]))
    r = c.getresponse()
    if r.status != 200:
        return None
    while True:
        line = r.fp.readline().decode()
        if line.startswith("data: "):
            c.close()
            return json.loads(line[6:])


def act(s, action, **kw):
    st, j = post("/api/act", dict(code=s["code"], pid=s["pid"], secret=s["secret"], action=action, **kw))
    return st, j


def game(n, roles=None, seed=0):
    rnd = random.Random(seed)
    IP[0] = "10.1.%d.%d" % (seed // 200, seed % 200)
    st, host = post("/api/create", {"name": "P0"})
    assert st == 200, host
    ss = [host]
    for i in range(1, n):
        st, j = post("/api/join", {"code": host["code"].lower(), "name": "P%d" % i})
        assert st == 200, j
        ss.append(j)
    assert post("/api/join", {"code": host["code"], "name": "p1"})[0] == 400       # duplicate name
    assert act(ss[1], "start")[0] == 400                                           # not host
    if roles:
        assert act(host, "settings", settings={"roles": roles, "night": 0, "discuss": 0, "vote": 0})[0] == 200
    else:
        act(host, "settings", settings={"night": 0, "discuss": 0, "vote": 0})
    st, j = act(host, "start")
    assert st == 200, j
    truth = None
    for step in range(6000):
        vs = [view(s) for s in ss]
        ph = vs[0]["phase"]
        if ph == "end":
            return vs[0]["winner"], vs[0]["log"]
        if truth is None:
            truth = {v["me"]: next(p["role"] for p in v["players"] if p["id"] == v["me"]) for v in vs}
            assert sorted(truth.values()).count("werewolf") == vs[0]["setup"]["werewolf"]
        # leak check
        for v in vs:
            mine = truth[v["me"]]
            alive_me = next(p for p in v["players"] if p["id"] == v["me"])["alive"]
            for p in v["players"]:
                if "role" in p and p["id"] != v["me"]:
                    ok = (not p["alive"]) or (mine == "werewolf" and p["role"] == "werewolf") or (not alive_me)
                    assert ok, ("leak", v["me"], p)
                    assert p["role"] == truth[p["id"]]
            t = v["task"]
            if alive_me and ph == "night":
                assert t and t["type"] != "dead", ("alive with no night task", v["me"], t)
        moved = False
        for s, v in zip(ss, vs):
            t = v["task"]
            if not t or t["type"] in ("dead", "wait") or v["mine"] is not None:
                continue
            ty = t["type"]
            if ty == "pick":
                opts = t["options"] + ([None] if t.get("none") or t.get("skip") else [])
                # wolves agree on one target half the time
                tgt = rnd.choice(opts) if opts else None
                st, j = act(s, "submit", target=tgt)
            elif ty == "pick2":
                st, j = act(s, "submit", targets=rnd.sample(t["options"], 2))
            elif ty == "witch":
                st, j = act(s, "submit", heal=rnd.random() < .5,
                            poison=rnd.choice(t["options"]) if t["can_poison"] and rnd.random() < .4 else None)
            else:
                st, j = act(s, "submit")
            assert st == 200, (t, j)
            moved = True
            if t.get("kind") == "seer" and (view(s)["task"] or {}).get("kind") == "seer":
                assert act(s, "submit", target=tgt)[0] == 400                      # seer is final
                FINAL[0] += 1
            break                                       # re-read views after each action
        if not moved:
            assert act(host, "skip")[0] == 200
    raise AssertionError(("game did not end", n, seed, vs[0]["day"], vs[0]["phase"]))


FINAL = [0]
wins = {}
for seed in range(60):
    n = 4 + seed % 13
    roles = None if seed % 2 or n < 7 else {"werewolf": max(1, n // 4), "seer": 1, "doctor": 1, "witch": 1, "hunter": 1, "cupid": 1 if n >= 6 else 0}
    w, log = game(n, roles, seed)
    wins[w] = wins.get(w, 0) + 1
print("60 games OK", wins, "seer-final checks", FINAL[0])
