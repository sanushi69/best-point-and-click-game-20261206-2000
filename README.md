# Lanterns of the Night Market

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sanushi69/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sanushi69/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure for the make.fun "Make the best point and click game" bounty. You are Nia, apprentice to Master Ila, a lantern mender at a night market. The great festival lantern has gone out — relight it before moonrise: oil from the barrel, the song from Pip the songbird (gold, red, blue), fire last of all.

## The game

- A painted night market: dusk sky, string lights, stalls, the festival gate, and the great lantern — all drawn in code, no images, no network.
- Nia walks where you click. Three glowing hotspots: the festival lantern, the oil barrel, Pip's cage.
- Master Ila remembers everything you do — her lines change when you strike a match on a dry wick, light a pane out of order, or char the wick.
- Pip sings the answer: light the lantern's three panes in the order he sang, gold, red, blue. Wrong panes sputter; three in a row chars the wick and you oil it all over again.
- Inventory strip with two objects: the brass oil can and a long match. Win screen with fireworks, and play again.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Click to walk, click a glowing ring to use it, click Master Ila to talk. `?shot=title|play|puzzle|win&seed=1` stages the four screenshots.

## Layout

- `game/index.html` — the page; `game/src/main.js` — boot and the one loop
- `game/src/config.js` — every number the game shares
- `game/src/state.js` — the game's whole state
- `game/src/dialogue.js` — Master Ila's dialogue graph and its memory
- `game/src/puzzles.js` — the lantern puzzle, as rules
- `game/src/input.js` — mouse and keyboard, in stage coordinates
- `game/src/scene.js` — the painted night market
- `game/src/character.js` — Nia and Master Ila
- `game/src/particles.js` — fireflies, embers, fireworks
- `game/src/audio.js` — sound with no files (WebAudio phrases)
- `game/src/render.js` — the composer: scene, hotspots, dialogue, inventory
- `game/src/shots.js` — the screenshot scenes
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
