# The Last Light of Gull Rock

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sanushi69/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sanushi69/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A point-and-click game for the [make.fun "Make the best point and click game" bounty](https://make.fun/c/best-point-and-click-game-20261206-2000).

One storm night in the lamp room of Gull Rock lighthouse, old keeper Tomas must
light the great lamp before the ship *Merryweather* reaches the rocks. Feed Pip
the one-eyed gull and he remembers your kindness; read the logbook and it tells
you the lamp's order — oil first, then flame, then wind the crank. Every puzzle
is solved from the story, never by trying everything on everything.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Click a hotspot and Tomas walks there before acting. Click an inventory item to
pick it up, then click a hotspot to use it there. The storm gives you four
minutes; talking to Pip pauses the clock, because even gulls deserve a moment.

## Layout

- `game/` — the game itself, plain static files: `index.html` plus one ES
  module per job under `game/src/` (`config`, `random`, `dialogue`, `state`,
  `walk`, `art`, `render`, `input`, `audio`, `shots`, `main`).
- `screenshots/` — four real renders of the game's own code (cover first).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the vendored make.fun
  library.
- `vendor/makefun-game.ts` — the kit's copy, unchanged.

All art and sound are drawn and synthesised by the game's own code; nothing is
loaded over the network.
