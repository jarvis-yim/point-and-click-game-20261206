# The Clockwork Conservatory

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jarvis-yim/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jarvis-yim/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click adventure for the make.fun "best point and click
game" bounty. Botanist Mira returns to a glass conservatory on the night a
storm approaches: talk to Pip the clockwork gardener, water the moonflower
with rainwater, wake Pip with its glowing petal, take the crank from his tool
cabinet, oil and turn the Great Pump, find the brass key in the drained
basin, unlock the bell gate, free the ivy-strangled rope, and ring the Dawn
Bell.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` statically).
Mouse only: click a labelled hotspot and Mira walks to it and uses it; click
an inventory item, then a hotspot, to use the item there. Dialogue choices
appear above the dialogue line. Keys: `H` hint, `L` story log, `R` restart,
`Esc` deselect. Score, progress, objective and timer are in the top bar; the
inventory strip is at the bottom.

## Layout

- `game/index.html`, `game/style.css` — page frame
- `game/src/main.js` — input, frame loop, HUD, screenshot scenes (`?shot=`)
- `game/src/art.js` — painted scenes and characters (canvas, no image files)
- `game/src/story.js` — hotspots and the puzzle chain
- `game/src/dialogue.js` — dialogue line, choices, story log
- `game/src/inventory.js` — items, icons, inventory strip
- `game/src/state.js` — state, score, objectives
- `main.ts` + `vendor/makefun-game.ts` — make.fun hand-in (copies `game/` and
  `screenshots/` to `/output`, writes `dossier.json`)
- `screenshots/` — four real renders of the game

MIT licensed. No network requests, no external assets, no libraries.
