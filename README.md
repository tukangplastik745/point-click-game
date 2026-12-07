# The Last Lantern

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/tukangplastik745/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/tukangplastik745/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A tiny original point & click adventure: dusk settles over the night market of Yogyakarta, and the festival procession starts at moonrise — but the Last Lantern, the final lantern grandmother ever made, has gone out. Play as Rara, the young lantern keeper: talk to Mbah Sari, gather what the lantern needs, and light it before the procession begins. One painted scene, drawn entirely in code; a grandmother who remembers what you have already done; a small puzzle solved from the story, not by combining everything with everything.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network request — the game is plain static files under `game/`.

## How to play

- Click the glowing spots to look, talk and take. Mbah Sari, the Last Lantern, the matchbox and the bottle of coconut oil are all clickable. Rara already carries her woven fan and a frangipani in her satchel.
- Pick up the matches and the oil, then use them on the lantern — oil first, then a spark.
- Keyboard: **Tab** moves between spots, **Enter** uses one, **1**–**4** choose an item from your satchel, **Esc** closes the dialogue.
- Screenshot states: open the game with `?shot=1` … `?shot=4` to jump straight to the cover scene, a mid-talk moment, the oiled lantern, or the lit ending.

## Files

- `game/index.html` — the page: canvas, hotspot buttons, dialogue box, satchel strip.
- `game/styles.css` — storybook styling for the scene and overlays.
- `game/src/scene.js` — the painted night market: sky, string lights, stalls, canopy, counter, lanterns and the two characters, drawn on canvas with seeded brush strokes.
- `game/src/puzzle.js` — the story state machine: flags, dialogue that remembers, the oil-then-match puzzle.
- `game/src/dialogue.js` — the typewriter dialogue box.
- `game/src/inventory.js` — the satchel: two slots, select-then-use.
- `game/src/audio.js` — synthesized gamelan-like plucks (Web Audio, no audio files).
- `game/src/shots.js` — deterministic screenshot states of real, reachable game states.
- `game/src/rng.js` — seeded random numbers, so the painting renders identically every load.
- `main.ts` — the make.fun hand-in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — four real renders of the game in a browser.

---

<sub>Entered on [make.fun](https://make.fun/?ref=6dn89r2e&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
