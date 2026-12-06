# starward-veyr-reach

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/kittenmin1/starward-veyr-reach/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/kittenmin1/starward-veyr-reach/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

**Starward — Survey of the Veyr Reach.** Pilot the survey skiff *Kestrel* through a
star cluster of eight worlds, a lost colony ark, two singing anomalies and a beacon
older than the Reach itself. Thrust with inertia, watch your fuel, scan for hidden
signals, dock at waystations to refuel and repair, and chart all 12 sites to
complete the survey. Finding the Ancient Beacon wakes the jump gate — and throws
you across the map. A complete, original 2D space exploration game in static
HTML/JS: no build step, no network, keyboard and mouse.

▶ **Play it in your browser:** https://kittenmin1.github.io/starward-veyr-reach/game/

![Finding the Ancient Beacon wakes the jump gate](screenshots/3-discovery.jpg)
*The Ancient Beacon, found: +300 data — and the jump gate comes online.*

![Survey flight over Thessaly, 4 of 12 sites charted](screenshots/1-flight.jpg)
*Thessaly, fourth site charted. Fuel, hull and the discovery log are always on screen.*

**Goal:** chart all 12 sites of the Veyr Reach.
**Watch:** fuel and hull — both are also points.
**Controls:** WASD / arrows thrust · E scan · click to autopilot · M star map · P pause · U mute.

## The survey

- **12 sites to chart** — eight worlds, the derelict colony ark *Meridian*, two singing anomalies, and the hidden Ancient Beacon.
- **Fuel is a decision.** A full-thrust leg between waystations burns over half the tank; coasting on inertia is free, and the ocean worlds Mirelle and Ilya let you skim-refuel on the way.
- **Hidden means hidden.** The anomalies and the beacon do not appear on the star map until your scanner picks them up (E, in range).
- **The beacon wakes the jump gate** — a shortcut across the Reach for whatever sites are still left.
- **Anomalies pay double data** (200) but drain your fuel while you survey them.
- **Dock to refuel and repair** at three waystations; asteroids cost 12 hull a hit.
- **One run takes about five minutes.** The Reach itself is hand-charted — the same layout every run, so a second run is about flying it better. Add `?seed=N` to the URL to reseed the stars and asteroid fields.

## Scoring

Final score = **data + 2 × salvage + fuel left + hull left + time bonus** (25 per Sol under par 8).

Finishing is not enough — finishing *clean* is the game. A sloppy survey and a tidy one no longer score the same.

![The star map: gold is uncharted, teal is surveyed](screenshots/2-map.jpg)
![Survey complete: the Reach is charted, and how you flew it is in the score](screenshots/4-complete.jpg)

## Run it locally

Needs Node 22.6 or newer (the server is TypeScript run directly — no build step):

```sh
node serve.ts
```

Then open http://localhost:8080 — WASD/arrows thrust, E scan, click to autopilot,
M star map, P pause.

---

<sub>Entered on [make.fun](https://make.fun/?ref=kittenmin&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
