# LETTERFALL — catch the rain, forge the words

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Alim-14-code/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-r1/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Alim-14-code/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-r1/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for desktop Chrome. Letters rain down
in columns — type a letter (or click it) to catch it into your word tray, then
press ENTER to forge the tray into a word.

**The twist:** the letters are a *moving resource* — you spell with what's
falling, not a fixed rack. A letter you need may rain down twice… or never.

## How to play

- **A–Z** — catch the lowest matching falling letter into the tray (or click a falling letter)
- **Backspace** — drop the last caught letter back into the rain
- **Enter** — forge the tray into a word
- A valid word scores **length² + letter values**, times your combo multiplier
- An invalid word costs **1 heart** and the letters scatter back into the fall
- A letter that hits the floor costs **1 heart** — you have 3 hearts
- **Golden letters** are worth double; chain valid words to grow your combo
- Speed rises every level (a level every 4 words forged)

## Run it

Serve `game/` with any static server and open `index.html` — no build step,
no network, no install:

```
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in desktop Chrome.

## Layout

- `game/index.html` — page shell, layout, how-to panel
- `game/src/main.js` — game loop + state machine + `?shot=` states
- `game/src/words.js` — dictionary + validation
- `game/src/letters.js` — falling-letter spawner + movement + golden letters
- `game/src/input.js` — keyboard + mouse input
- `game/src/render.js` — drawing (DOM tiles, tray, HUD)
- `game/src/score.js` — scoring, combo, levels, hearts
- `game/src/shots.js` — deterministic `?shot=start|play|end` screenshot states
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

MIT licensed. Built for the make.fun competition
"Build a Word Game People Want to Play".
