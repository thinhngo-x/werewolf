#!/bin/sh
# Start a throwaway server on 127.0.0.1:18095 and run every check: 60 random games (no role leaks, all end),
# timers/kick/leave/abort/again/auth, and every recorded view rendered by app.js in Node (EN + VI).
set -e
cd "$(dirname "$0")"
T=$(mktemp -d)
PORT=18095 ALLOW_ANY_ORIGIN=1 TRUST_PROXY_HEADER=Cf-Connecting-Ip BOT_SPEED=0.1 python3 ../web/app.py >"$T/server.log" 2>&1 &
PID=$!
trap 'kill $PID; rm -rf "$T"' EXIT
sleep 1
python3 games.py 18095
python3 flows.py 18095
(cd "$T" && python3 "$OLDPWD/dump_views.py" 18095 >/dev/null && node "$OLDPWD/render.js" "$OLDPWD/../web/static/app.js" | head -1)
