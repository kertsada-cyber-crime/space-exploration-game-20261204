# Astra Surveyor — Chart the Kestrel Reach

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/kertsada-cyber-crime/space-exploration-game-20261204/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/kertsada-cyber-crime/space-exploration-game-20261204/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A complete, original 2D space exploration game for the make.fun bounty
**best-space-exploration-game-20261204-1200** ($175).

You pilot the survey ship **SS Kestrel** across a hand-charted star map.
Survey all **7 worlds** of the Kestrel Reach — Veyra, Thalos, Iridia,
Korgath, Selene Minor, The Shroud and Ember Gate — before your fuel runs
out. Scan planets for Data, earn Credits, refuel at Kestrel Station,
and steer clear of the asteroid belt.

## How to play

- **WASD / arrow keys** — thrust (the ship drifts; plan your burns)
- **E** — scan the nearest world in range
- **F** — refuel at Kestrel Station (10 Credits)
- **R** — restart after the mission ends
- **Click** — mark a navigation target

Fuel burns while you thrust and every scan costs fuel, so every route is
a decision. Run dry far from the station and the mission is lost.

## Run it

```sh
cd game && python3 -m http.server 8080   # open http://localhost:8080
```

No build step, no network, no libraries: plain static files under `game/`.

## Files

- `game/src/config.js` — worlds, station, ship tuning
- `game/src/world.js` — simulation: physics, fuel, scanning, hazards, log
- `game/src/render.js` — canvas drawing: map, ship, HUD, minimap, log
- `game/src/input.js` — keyboard + mouse
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — game loop
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)

Screenshots in `screenshots/` are real renders of this game's own code.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
