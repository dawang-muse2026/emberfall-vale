[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/dawang-muse2026/emberfall-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/dawang-muse2026/emberfall-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

# Emberfall Vale — an open-world wander

A complete, original open-world game that plays offline in a desktop browser
from its own static files. No build step, no network requests, no libraries.

**The game:** You are a wanderer in Emberfall Vale, a small valley with a
village, a windmill, a river, a lake, a pinewood, a sunken shrine and a beacon
on the mountain. Elder Maren asks you to gather the **four sunshards**
hidden at the valley's landmarks and light the **Ember Beacon**. Walk the
dirt roads, or mount **Bramble the horse** at the village and gallop.

**What's in the world**

- A map — a live minimap plus a full map (`M`) with the road, the landmarks
  and a click-to-set waypoint.
- A character — the wanderer, on foot or on horseback, with run stamina.
- A route — dirt roads join every landmark, and a gold line and an
  on-screen arrow point at your current objective.
- Landmarks — Millbrook Village, Old Windmill (sails turn), Stone Bridge over
  the Grey River, Pinewood Hollow, Sunken Shrine on Crystal Lake, Ember Beacon.
- A task — collect 4 sunshards, then light the beacon; the win screen shows
  your time.
- A world crossed on foot or by vehicle — walk, run, or ride the horse.

**Controls:** WASD / arrows — move · Shift — run / gallop · E — talk, mount,
dismount · M — full map (click to set a waypoint) · R — start a new morning.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the kit library in
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; `game/src/` holds one file per job:
  `config.js` (world constants and landmarks), `world.js` (terrain and
  collision), `input.js` (keyboard and mouse), `audio.js` (synthesized
  sounds), `render.js` (terrain, characters, HUD, map), `main.js` (loop and
  quest), `shots.js` (staged states for the screenshots).
- `screenshots/` — 4 real renders of the game's own code.
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.
- `main.ts`, `serve.ts`, `shots.json` — hand-in program, local server, shot list.

Entered on [make.fun](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards
