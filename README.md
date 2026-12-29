# Werewolf — no game master needed

The party game Werewolf (a.k.a. Mafia) for 4–20 people in the same room, each on their own phone. **The app is the
narrator**: nobody has to sit out to run the game. English and Vietnamese (Tiếng Việt).

- **Join with a code.** One person creates a game and shares a 4-letter code or link; no accounts, no install.
- **Roles:** Werewolf, Seer, Doctor, Witch, Hunter, Cupid, Villager. A suggested mix follows the player count; the
  host can change it, plus the rules (reveal the dead's roles, discussion / night / vote timers…).
- **Nights that can't be read from the room.** Every living player has something to tap at night (sleepers tap a
  glowing star), so nobody can tell who is awake from who is tapping. Night stages for a role run even after that
  player is dead, so the night's length leaks nothing either.
- **Private by construction.** The server builds each phone's view separately: a phone never receives a role its
  player may not know. Your own role stays hidden until you turn your card over.
- **Narrator voice** (optional) on the host's phone, using the phone's own text-to-speech in the page's language.
- **Bots** to try the game alone.
- Small: one Python file with no dependencies (standard library only), plain HTML/CSS/JS, Server-Sent Events.
  Games live in memory only; nothing is written to disk.

## Run it

```sh
docker compose up -d --build          # http://127.0.0.1:8080
# or, with Python 3.10+ and nothing else:
python3 web/app.py                    # PORT=8080 by default
```

Phones need to reach it, so for a real game put it behind HTTPS (a reverse proxy, or a tunnel such as Cloudflare
Tunnel) and share that address. Settings (environment variables):

| Variable | Meaning |
|---|---|
| `PORT` | listen port (default 8080) |
| `SITE_HOST` | the public host name, e.g. `werewolf.example.org`; POSTs from any other origin are refused. Unset: the request's own `Host`. |
| `TRUST_PROXY_HEADER` | header with the real client IP, e.g. `Cf-Connecting-Ip` or `X-Real-Ip`, used for the per-IP rate limits. Set it **only** behind a proxy that always sets this header, otherwise clients could forge it. |

Limits built in: 300 rooms, 20 players per room, 600 live connections, 4 KB requests, game creation 30/h and joins
120/h per client IP. A restart ends running games; idle rooms expire after 2 h with nobody connected (12 h at most).

## How a game runs

1. **Lobby:** players join; the host picks roles and rules, may add bots, and starts. Each phone shows its role.
2. **Night:** Cupid links two lovers (first night only) → the werewolves choose a victim together (they see each
   other's picks), the Seer looks at one player, the Doctor protects one (never the same player two nights running)
   → the Witch learns the victim and may heal them once per game and poison someone once per game. A stage ends when
   all living players have answered or its timer runs out.
3. **Morning:** the app tells who died ("found dead", the cause is never shown). A dead lover takes the other along;
   a dead Hunter shoots someone.
4. **Day:** talk, then vote. Most votes is eliminated; a tie, or at least as many "no one" votes, saves everybody.
   Votes are published.
5. **End:** the village wins when no werewolf is left; the werewolves when they are at least as many as everyone else;
   lovers from opposite sides when they are the last two alive.

The host can move on without waiting for a stuck phone ("don't wait any longer") and end the game.

## Tests

```sh
tests/run.sh       # Python 3 + Node
```

Starts a throwaway server and plays 60 random full games over HTTP (checking that no view ever leaks a role and
every game ends), tests timers, kick/leave/abort/play again, auth and a solo game with bots, then renders every
recorded view through `app.js` in a small DOM shim, in both languages.

`GET /healthz` answers `{"ok": true, "playing": N}`: N games are under way (past the lobby, someone connected or
active in the last 10 minutes). A restart ends them, so an automatic deploy can wait for `playing` to reach 0.

## Contributing

`main` is protected: changes go through a pull request, and the **CI** workflow (`tests` job: the suite above plus a
Docker build) must pass before merging.

## License

MIT
