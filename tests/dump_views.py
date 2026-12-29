import os
import sys, json
sys.argv = [sys.argv[0], sys.argv[1]]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "games.py")).read().split("FINAL = [0]")[0]
exec(src)
ALL = []
_view = view
def view(s):
    v = _view(s)
    if v: ALL.append(v)
    return v
FINAL = [0]
for seed in (101, 102, 103):
    IP[0] = "10.7.0.%d" % seed
    game(8, {"werewolf": 2, "seer": 1, "doctor": 1, "witch": 1, "hunter": 1, "cupid": 1}, seed)
# lobby views too
_, hst = post("/api/create", {"name": "Lobby host"}); post("/api/join", {"code": hst["code"], "name": "Guest"})
ALL.append(view(hst))
json.dump(ALL, open("views.json", "w"))  # in the current directory
print(len(ALL), "views; phases", sorted({(v["phase"], v["stage"], (v["task"] or {}).get("type"), (v["task"] or {}).get("kind")) for v in ALL}, key=str))
