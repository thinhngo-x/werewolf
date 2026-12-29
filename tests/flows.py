import os
import sys, time, random
sys.argv = [sys.argv[0], sys.argv[1]]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "games.py")).read().split("FINAL = [0]")[0])
IP[0] = "10.9.9.9"
_, host = post("/api/create", {"name": "Host"})
ss = [host] + [post("/api/join", {"code": host["code"], "name": "N%d" % i})[1] for i in range(1, 6)]
assert act(host, "kick", target=ss[5]["pid"])[0] == 200 and view(ss[5]) is None          # kicked player loses access
assert act(ss[4], "leave")[0] == 200
v = view(host); assert len(v["players"]) == 4, len(v["players"])
assert v["settings"]["roles"]["werewolf"] == 1 and v["settings"]["auto"]
act(host, "settings", settings={"night": 1, "discuss": 1, "vote": 1})
assert act(host, "start")[0] == 200
assert post("/api/join", {"code": host["code"], "name": "Late"})[1]["error"] == "in_game"
time.sleep(9)                       # nobody acts: night stages, day and vote must all time out
v = view(host); print("after timeouts:", v["phase"], "day", v["day"])
assert v["day"] >= 2 or v["phase"] in ("day", "vote")
assert act(host, "abort")[0] == 200 and view(host)["winner"] == "aborted"
assert act(host, "again")[0] == 200
v = view(host); assert v["phase"] == "lobby" and all(p["alive"] and "role" not in p for p in v["players"])
st, j = post("/api/act", dict(code=host["code"], pid=host["pid"], secret="wrong", action="start"))
assert st == 400 and j["error"] == "no_player"
print("timers, kick, leave, abort, again, auth: OK")

# one human + bots: the host can test alone; bots answer by themselves, the human answers at random
IP[0] = "10.9.9.10"
_, solo = post("/api/create", {"name": "Solo"})
for _ in range(5):
    assert act(solo, "addbot")[0] == 200
v = view(solo); assert sum(p["bot"] for p in v["players"]) == 5 and v["settings"]["roles"]["werewolf"] == 2
act(solo, "settings", settings={"night": 0, "discuss": 0, "vote": 0})
assert act(solo, "start")[0] == 200
_c = http.client.HTTPConnection(HOST, PORT, timeout=5); _c.request("GET", "/healthz")
assert json.loads(_c.getresponse().read())["playing"] >= 1          # a deploy script waits for 0
t0 = time.time()
while time.time() - t0 < 120:
    v = view(solo)
    if v["phase"] == "end":
        break
    t = v["task"]
    if t and v["mine"] is None and t["type"] not in ("dead", "wait"):
        if t["type"] == "pick":
            act(solo, "submit", target=random.choice(t["options"]) if t["options"] else None)
        elif t["type"] == "pick2":
            act(solo, "submit", targets=random.sample(t["options"], 2))
        elif t["type"] == "witch":
            act(solo, "submit", heal=False, poison=None)
        else:
            act(solo, "submit")
    time.sleep(0.05)
assert v["phase"] == "end", ("bots stalled", v["phase"], v["stage"], v["day"])
print("solo game with 5 bots ended:", v["winner"], "after day", v["day"], "in %.0fs" % (time.time() - t0))
assert act(solo, "leave")[0] == 400   # in end phase leave is refused; 'again' then leave closes the room
act(solo, "again"); assert act(solo, "leave")[0] == 200 and view(solo) is None
