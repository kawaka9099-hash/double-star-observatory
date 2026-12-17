# Double Star Observatory — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kawaka9099-hash/double-star-observatory/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kawaka9099-hash/double-star-observatory/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

An entry for the [make.fun spot-the-difference competition](https://make.fun/c/best-spot-the-difference-game-20261216-0400).

Two pictures look identical. They are not.

**Double Star Observatory** is a complete spot-the-difference game drawn
entirely in code — no images, no fonts, no network requests. Three scenes,
nine hidden differences in each:

1. **The Observatory at Dusk** — a keeper, a cat in a red scarf, and a
   telescope pointed at the first stars.
2. **The Night Market Lane** — lanterns, noodle steam, and one very
   patient cat.
3. **The Morning Platform** — the Starlight Line is almost ready to leave.

## How to play

- Click a difference in **either** picture. Green numbered rings mark it on
  both twins, and the HUD counter shows how many remain.
- Your comparison ring mirrors onto the other picture as you move, so your
  eyes can flick between exactly the same spot on both.
- Wrong clicks cost 25 points, break your combo, and add 5 seconds.
- Three hints per scene pulse a ring around a hiding difference (−50 points).
- Keyboard play: arrow keys / WASD move the ring, `Tab` switches picture,
  `Enter` marks, `H` hint, `P` pause, `R` restart, `1–3` change scene,
  `M` mute.
- Finish a scene for a star rating, a time bonus, and the full list of the
  nine differences you hunted down. Best scores are kept per scene.

## Run it

Static files, no build step:

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html` in a
desktop browser. It plays fully offline.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html` — the page (one canvas, no external requests)
- `game/src/paint.js` — deterministic canvas painting helpers
- `game/src/scenes.js` — the three code-drawn scenes and their differences
- `game/src/main.js` — game state, HUD, input, markers, hints, win screen
- `game/src/audio.js` — synthesized WebAudio chimes (no audio files)
- `screenshots/` — four real renders of the game (first is the cover)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed. Original art, names, and sounds, drawn and synthesized in code.
